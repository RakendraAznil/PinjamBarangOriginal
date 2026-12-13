/**
 * Kumpulan fungsi JavaScript murni (pure functions) untuk logika bisnis PinjamBarang.
 * Dipisahkan dari komponen visual React agar mudah diuji secara terisolasi (Unit Testing).
 */

export const KATEGORI_VALID = [
  "Elektronik",
  "Praktikum",
  "Olahraga",
  "Alat Musik",
  "Buku & Belajar",
  "Camping & Outdoor",
  "Peralatan Rumah",
  "Lainnya",
];

export const KATEGORI_OPTIONS = [
  { value: "Elektronik", label: "Elektronik & Media" },
  { value: "Praktikum", label: "Alat Praktikum" },
  { value: "Olahraga", label: "Olahraga" },
  { value: "Alat Musik", label: "Alat Musik" },
  { value: "Buku & Belajar", label: "Buku & Belajar" },
  { value: "Camping & Outdoor", label: "Camping & Outdoor" },
  { value: "Peralatan Rumah", label: "Peralatan Rumah" },
  { value: "Lainnya", label: "Lainnya" },
];
const BULAN_PENDEK = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

/**
 * 1. Fungsi Filter & Pencarian Katalog Barang
 *
 * Kontrak Fungsi:
 * - Seharusnya terjadi:
 *   Mengembalikan array baru berisi item yang nama atau pemiliknya mengandung `keyword`
 *   (case-insensitive, spasi diabaikan di awal/akhir) dan cocok dengan `selectedKategori`
 *   (atau semua kategori jika `selectedKategori` kosong).
 * - Tidak seharusnya terjadi:
 *   Tidak boleh memutasi array `items` asli, tidak boleh melempar error (crash) jika `items`
 *   bukan array / bernilai null, dan tidak boleh meloloskan item dari kategori berbeda.
 */
export function filterItems(items, keyword = "", selectedKategori = "") {
  if (!Array.isArray(items)) {
    return [];
  }

  const normalizedKeyword = String(keyword ?? "")
    .trim()
    .toLowerCase();
  const normalizedKategori = String(selectedKategori ?? "").trim();

  return items.filter((item) => {
    if (!item || typeof item !== "object") return false;

    const nama = String(item.nama ?? "").toLowerCase();
    const pemilik = String(item.pemilik ?? "").toLowerCase();

    const matchKeyword =
      normalizedKeyword === "" ||
      nama.includes(normalizedKeyword) ||
      pemilik.includes(normalizedKeyword);

    const matchKategori =
      normalizedKategori === "" || item.kategori === normalizedKategori;

    return matchKeyword && matchKategori;
  });
}

/**
 * 2. Fungsi Validasi Form Tambah / Edit Barang
 *
 * Kontrak Fungsi:
 * - Seharusnya terjadi:
 *   Mengembalikan `{ isValid: true, errors: [] }` bila nama minimal 3 karakter (setelah trim),
 *   kategori termasuk ["Elektronik", "Praktikum"], serta pemilik dan deskripsi tidak kosong.
 *   Mengembalikan `{ isValid: false, errors: [...] }` berisi daftar pesan kesalahan bila tidak valid.
 * - Tidak seharusnya terjadi:
 *   Tidak boleh meloloskan input yang hanya berisi spasi ("   "), tidak boleh menerima kategori
 *   sembarang di luar daftar valid, dan tidak boleh crash jika `payload` bernilai null/undefined.
 */
export function validateItemInput(payload) {
  if (!payload || typeof payload !== "object") {
    return {
      isValid: false,
      errors: ["Data barang tidak boleh kosong."],
    };
  }

  const errors = [];
  const nama = String(payload.nama ?? "").trim();
  const kategori = String(payload.kategori ?? "").trim();
  const pemilik = String(payload.pemilik ?? "").trim();
  const deskripsi = String(payload.deskripsi ?? "").trim();

  if (nama.length < 3) {
    errors.push("Nama barang minimal harus 3 karakter.");
  }

  if (!KATEGORI_VALID.includes(kategori)) {
    errors.push(
      `Kategori harus salah satu dari: ${KATEGORI_VALID.join(", ")}.`,
    );
  }

  if (pemilik.length === 0) {
    errors.push("Nama pemilik wajib diisi.");
  }

  if (deskripsi.length === 0) {
    errors.push("Deskripsi barang wajib diisi.");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * 3. Fungsi Format Tanggal Bahasa Indonesia
 *
 * Kontrak Fungsi:
 * - Seharusnya terjadi:
 *   Mengonversi string tanggal ISO atau objek Date yang valid menjadi teks tanggal ringkas
 *   berformat "D MMM YYYY" dalam Bahasa Indonesia (contoh: "6 Des 2026") berdasarkan UTC.
 * - Tidak seharusnya terjadi:
 *   Tidak boleh menghasilkan string "Invalid Date" atau "NaN" ketika diberi input kosong,
 *   null, undefined, boolean, atau teks tanggal yang rusak; melainkan mengembalikan "-".
 */
export function formatTanggalIndonesia(dateInput) {
  if (
    dateInput === null ||
    dateInput === undefined ||
    dateInput === "" ||
    typeof dateInput === "boolean"
  ) {
    return "-";
  }

  const parsedDate =
    dateInput instanceof Date ? dateInput : new Date(dateInput);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
  }

  const tanggal = parsedDate.getUTCDate();
  const bulan = BULAN_PENDEK[parsedDate.getUTCMonth()];
  const tahun = parsedDate.getUTCFullYear();

  return `${tanggal} ${bulan} ${tahun}`;
}
