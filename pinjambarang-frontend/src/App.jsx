import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import SearchForm from "./components/SearchForm";
import ItemList from "./components/ItemList";
import AddForm from "./components/AddForm";
import ErrorMessage from "./components/Error";
import LoadingSpinner from "./components/Loading";

function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [keyword, setKeyword] = useState("");
  const [selectedKategori, setSelectedKategori] = useState("");

  // 1. GET: Mengambil data langsung dari Backend NestJS
  const fetchItems = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("http://localhost:3000/items");

      if (!response.ok) {
        throw new Error(
          "Terjadi kesalahan koneksi saat menyambung ke server NestJS.",
        );
      }

      const data = await response.json();

      // Memastikan setiap item memiliki gambar untuk tampilan UI
      const formattedItems = data.map((item, index) => ({
        ...item,
        gambar:
          item.gambar ||
          (index % 2 === 0
            ? "https://tokocentralpc.com/wp-content/uploads/2024/10/Untitled-222.jpg"
            : "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=500&q=80"),
      }));

      setItems(formattedItems);
    } catch (err) {
      setError(err.message || "Gagal mengambil data dari server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchItems();
  }, []);

  // 2. POST: Mengirim data barang baru ke Backend NestJS
  const handleAddItem = async (newItem) => {
    try {
      // Hanya kirim properti yang diizinkan oleh CreateItemDto
      const payload = {
        nama: newItem.nama,
        kategori: newItem.kategori,
        pemilik: newItem.pemilik,
        deskripsi: newItem.deskripsi,
      };

      const response = await fetch("http://localhost:3000/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = Array.isArray(errorData.message)
          ? errorData.message.join("\n")
          : errorData.message;
        throw new Error(errorMessage || "Gagal menambahkan barang ke server.");
      }

      const createdItem = await response.json();

      // Tambahkan gambar fallback agar kartu di UI tetap tampil bagus
      const itemWithImage = {
        ...createdItem,
        gambar:
          newItem.gambar ||
          "https://tokocentralpc.com/wp-content/uploads/2024/10/Untitled-222.jpg",
      };

      setItems([itemWithImage, ...items]);
    } catch (err) {
      alert(`Validasi / Server Error:\n${err.message}`);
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
    <div className="min-vh-100 bg-white">
      <Navbar />

      <main className="container my-4">
        <div className="mb-4">
          <h2 className="h4 text-primary fw-bold">Katalog Peminjaman Barang</h2>
          <p className="text-muted">
            Total Barang Tersedia: <strong>{filteredItems.length}</strong> item
          </p>
        </div>

        <SearchForm
          keyword={keyword}
          setKeyword={setKeyword}
          selectedKategori={selectedKategori}
          setSelectedKategori={setSelectedKategori}
        />

        <AddForm onAddItem={handleAddItem} />

        {/* Conditional Rendering State: Loading, Error, atau Success */}
        {loading && <LoadingSpinner />}

        {error && <ErrorMessage message={error} onRetry={fetchItems} />}

        {!loading && !error && <ItemList items={filteredItems} />}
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
