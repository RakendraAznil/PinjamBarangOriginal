import { useState, useEffect, useCallback } from "react";
import Navbar from "./components/Navbar";
import AuthForm from "./components/AuthForm";
import SearchForm from "./components/SearchForm";
import ItemList from "./components/ItemList";
import AddForm from "./components/AddForm";
import EditModal from "./components/EditModal";
import ErrorMessage from "./components/Error";
import LoadingSpinner from "./components/Loading";

const API_BASE_URL = "http://localhost:3000";

const FALLBACK_IMAGES = [
  "https://tokocentralpc.com/wp-content/uploads/2024/10/Untitled-222.jpg",
  "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=500&q=80",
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
  const [editingItem, setEditingItem] = useState(null);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("authUser");
    setToken("");
    setUser(null);
    setItems([]);
    setError(null);
  }, []);

  const handleLoginSuccess = (accessToken, loggedInUser) => {
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("authUser", JSON.stringify(loggedInUser));
    setToken(accessToken);
    setUser(loggedInUser);
  };

  // 1. READ (GET /items) dengan melampirkan Header Authorization: Bearer <token>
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
        alert("Sesi berakhir atau token tidak valid (401). Silakan login kembali.");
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

  // 2. CREATE (POST /items) dengan Header Authorization: Bearer <token>
  const handleAddItem = async (newItem) => {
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
        throw new Error(errorMessage || "Gagal menambahkan barang ke server.");
      }

      const createdItem = await response.json();
      setItems((prev) => [withFallbackImage(createdItem, 0), ...prev]);
      return true;
    } catch (err) {
      alert(`Validasi / Server Error:\n${err.message}`);
      return false;
    }
  };

  // 3. UPDATE (PATCH /items/:id) dengan Header Authorization: Bearer <token>
  const handleUpdateItem = async (id, updatePayload) => {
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
  };

  const handleToggleStatus = async (item) => {
    await handleUpdateItem(item.id, { status: !item.status });
  };

  // 4. DELETE (DELETE /items/:id) dengan Header Authorization: Bearer <token>
  const handleDeleteItem = async (item) => {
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
  };

  const filteredItems = items.filter((item) => {
    const matchKeyword = item.nama
      .toLowerCase()
      .includes(keyword.toLowerCase());
    const matchKategori =
      selectedKategori === "" || item.kategori === selectedKategori;
    return matchKeyword && matchKategori;
  });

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
              setKeyword={setKeyword}
              selectedKategori={selectedKategori}
              setSelectedKategori={setSelectedKategori}
            />

            <AddForm
              key={user?.id || "default"}
              onAddItem={handleAddItem}
              defaultPemilik={user?.nama || ""}
            />

            {loading && <LoadingSpinner />}

            {error && <ErrorMessage message={error} onRetry={fetchItems} />}

            {!loading && !error && (
              <ItemList
                items={filteredItems}
                onEdit={(item) => setEditingItem(item)}
                onDelete={handleDeleteItem}
                onToggleStatus={handleToggleStatus}
              />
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
