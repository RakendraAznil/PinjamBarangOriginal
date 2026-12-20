import { useState, useEffect, useCallback, useMemo } from "react";
import Navbar from "./components/Navbar";
import AuthForm from "./components/AuthForm";
import SearchForm from "./components/SearchForm";
import ItemList from "./components/ItemList";
import AddForm from "./components/AddForm";
import EditModal from "./components/EditModal";
import ErrorMessage from "./components/Error";
import LoadingSpinner from "./components/Loading";
import { useDebounce } from "./hooks/useDebounce";
import { filterItems } from "./utils/itemHelpers";
import { API_URL } from "./lib/api";

const API_BASE_URL = API_URL;
const ITEMS_PER_PAGE = 6;

// Gambar fallback terkompresi dengan dimensi sesuai kartu (w=400, q=75, format otomatis WebP/AVIF)
const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=75",
  "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=400&q=75",
];

function withFallbackImage(item, index = 0) {
  return {
    ...item,
    gambar: item.gambar || FALLBACK_IMAGES[index % FALLBACK_IMAGES.length],
  };
}

function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem("accessToken") || "",
  );
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("authUser");
    return saved ? JSON.parse(saved) : null;
  });

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [keyword, setKeyword] = useState("");
  const [selectedKategori, setSelectedKategori] = useState("");
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [editingItem, setEditingItem] = useState(null);

  // Optimisasi 1: Debouncing input pencarian selama 300ms agar tidak memfilter ulang di setiap ketikan
  const debouncedKeyword = useDebounce(keyword, 300);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("authUser");
    setToken("");
    setUser(null);
    setItems([]);
    setError(null);
  }, []);

  const handleLoginSuccess = useCallback((accessToken, loggedInUser) => {
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("authUser", JSON.stringify(loggedInUser));
    setToken(accessToken);
    setUser(loggedInUser);
  }, []);

  const handleKeywordChange = useCallback((nextKeyword) => {
    setKeyword(nextKeyword);
    setVisibleCount(ITEMS_PER_PAGE);
  }, []);

  const handleKategoriChange = useCallback((nextKategori) => {
    setSelectedKategori(nextKategori);
    setVisibleCount(ITEMS_PER_PAGE);
  }, []);

  // 1. READ (GET /items)
  const fetchItems = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/items`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        handleLogout();
        alert(
          "Sesi berakhir atau token tidak valid (401). Silakan login kembali.",
        );
        return;
      }

      if (!response.ok) {
        throw new Error(
          "Terjadi kesalahan koneksi saat menyambung ke server NestJS.",
        );
      }

      const data = await response.json();
      setItems(data.map((item, idx) => withFallbackImage(item, idx)));
    } catch (err) {
      setError(err.message || "Gagal mengambil data dari server.");
    } finally {
      setLoading(false);
    }
  }, [token, handleLogout]);

  useEffect(() => {
    if (token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchItems();
    }
  }, [token, fetchItems]);

  // 2. CREATE (POST /items)
  const handleAddItem = useCallback(
    async (newItem) => {
      try {
        const response = await fetch(`${API_BASE_URL}/items`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newItem),
        });

        if (response.status === 401) {
          handleLogout();
          alert("Sesi tidak valid (401). Silakan login kembali.");
          return false;
        }

        if (!response.ok) {
          const errorData = await response.json();
          const errorMessage = Array.isArray(errorData.message)
            ? errorData.message.join("\n")
            : errorData.message;
          throw new Error(
            errorMessage || "Gagal menambahkan barang ke server.",
          );
        }

        const createdItem = await response.json();
        setItems((prev) => [withFallbackImage(createdItem, 0), ...prev]);
        return true;
      } catch (err) {
        alert(`Validasi / Server Error:\n${err.message}`);
        return false;
      }
    },
    [token, handleLogout],
  );

  // 2b. AI DRAFT GENERATOR (POST /ai/generate-item) — Human-in-the-Loop (TIDAK menyimpan ke database)
  const handleGenerateAiDraft = useCallback(
    async (rawText) => {
      let response;
      try {
        response = await fetch(`${API_BASE_URL}/ai/generate-item`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ rawText }),
        });
      } catch {
        throw new Error(
          "Gagal menghubungi layanan AI di server backend. Pastikan backend berjalan atau isi form barang secara manual.",
        );
      }

      if (response.status === 401) {
        handleLogout();
        throw new Error(
          "Sesi berakhir atau token tidak valid (401 Unauthorized). Silakan login kembali.",
        );
      }

      if (response.status === 429) {
        throw new Error(
          "Terlalu banyak permintaan ke AI (429 Too Many Requests). Maksimal 10 draf per menit—silakan tunggu sebentar atau isi form secara manual.",
        );
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errorMessage = Array.isArray(data.message)
          ? data.message.join(" ")
          : data.message;
        throw new Error(
          errorMessage ||
            `Gagal membuat draf AI (HTTP ${response.status}). Silakan isi form barang secara manual.`,
        );
      }

      return data;
    },
    [token, handleLogout],
  );

  // 3. UPDATE (PATCH /items/:id)
  const handleUpdateItem = useCallback(
    async (id, updatePayload) => {
      try {
        const response = await fetch(`${API_BASE_URL}/items/${id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updatePayload),
        });

        if (response.status === 401) {
          handleLogout();
          alert("Sesi tidak valid (401). Silakan login kembali.");
          return false;
        }

        if (!response.ok) {
          const errorData = await response.json();
          const errorMessage = Array.isArray(errorData.message)
            ? errorData.message.join("\n")
            : errorData.message;
          throw new Error(errorMessage || "Gagal memperbarui barang.");
        }

        const updatedItem = await response.json();
        setItems((prev) =>
          prev.map((item, idx) =>
            item.id === id ? withFallbackImage(updatedItem, idx) : item,
          ),
        );
        return true;
      } catch (err) {
        alert(`Gagal memperbarui barang:\n${err.message}`);
        return false;
      }
    },
    [token, handleLogout],
  );

  const handleToggleStatus = useCallback(
    async (item) => {
      await handleUpdateItem(item.id, { status: !item.status });
    },
    [handleUpdateItem],
  );

  // 4. DELETE (DELETE /items/:id)
  const handleDeleteItem = useCallback(
    async (item) => {
      const confirmed = window.confirm(
        `Yakin ingin menghapus barang "${item.nama}"?`,
      );
      if (!confirmed) return;

      try {
        const response = await fetch(`${API_BASE_URL}/items/${item.id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          handleLogout();
          alert("Sesi tidak valid (401). Silakan login kembali.");
          return;
        }

        if (!response.ok) {
          throw new Error("Gagal menghapus barang dari server.");
        }

        setItems((prev) => prev.filter((i) => i.id !== item.id));
      } catch (err) {
        alert(err.message);
      }
    },
    [token, handleLogout],
  );

  const handleSelectEdit = useCallback((item) => {
    setEditingItem(item);
  }, []);

  // Optimisasi 2: useMemo untuk menghindari komputasi filter berulang saat state lain (misal modal edit) berubah
  const filteredItems = useMemo(
    () => filterItems(items, debouncedKeyword, selectedKategori),
    [items, debouncedKeyword, selectedKategori],
  );

  // Optimisasi 3: Load More / Pagination bertahap agar tidak merender seluruh daftar panjang sekaligus
  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount],
  );

  const remainingCount = filteredItems.length - visibleItems.length;

  return (
    <div className="min-vh-100 d-flex flex-column bg-light">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="container my-4 flex-grow-1">
        {!token ? (
          <AuthForm onLoginSuccess={handleLoginSuccess} />
        ) : (
          <>
            <div className="mb-4">
              <h2 className="h4 text-primary fw-bold">
                Katalog Peminjaman Barang
              </h2>
              <p className="text-muted mb-0">
                Total Barang Ditemukan:{" "}
                <strong>{filteredItems.length}</strong> item
              </p>
            </div>

            <SearchForm
              keyword={keyword}
              onKeywordChange={handleKeywordChange}
              selectedKategori={selectedKategori}
              onKategoriChange={handleKategoriChange}
            />

            <AddForm
              key={user?.id || "default"}
              onAddItem={handleAddItem}
              onGenerateDraft={handleGenerateAiDraft}
              defaultPemilik={user?.nama || ""}
            />

            {loading && <LoadingSpinner />}

            {error && <ErrorMessage message={error} onRetry={fetchItems} />}

            {!loading && !error && (
              <>
                <ItemList
                  items={visibleItems}
                  onEdit={handleSelectEdit}
                  onDelete={handleDeleteItem}
                  onToggleStatus={handleToggleStatus}
                />

                {remainingCount > 0 && (
                  <div className="text-center mt-4">
                    <button
                      type="button"
                      className="btn btn-outline-primary px-4 fw-medium"
                      onClick={() =>
                        setVisibleCount((prev) => prev + ITEMS_PER_PAGE)
                      }
                    >
                      Muat Lebih Banyak ({remainingCount} barang lainnya)
                    </button>
                  </div>
                )}
              </>
            )}

            {editingItem && (
              <EditModal
                key={editingItem.id}
                item={editingItem}
                onClose={() => setEditingItem(null)}
                onSave={handleUpdateItem}
              />
            )}
          </>
        )}
      </main>

      <footer className="bg-dark text-white text-center py-3 mt-5">
        <p className="mb-0">
          &copy; 2026 PinjamBarang - Proyek Fullstack React & NestJS
        </p>
      </footer>
    </div>
  );
}

export default App;
