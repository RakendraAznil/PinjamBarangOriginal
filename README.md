# PinjamBarang — Aplikasi Katalog Peminjaman Barang Kampus

**PinjamBarang** adalah aplikasi web *fullstack* untuk mengelola katalog peminjaman peralatan elektronik dan alat praktikum di lingkungan kampus. Pengguna dapat mendaftarkan akun, masuk secara aman menggunakan autentikasi JWT, mencari dan memfilter ketersediaan barang secara *real-time*, serta melakukan operasi CRUD (Tambah, Lihat, Edit, Pinjamkan/Kembalikan, dan Hapus) pada data barang.

## Tech Stack
- **Frontend**: React 19 + Vite + Bootstrap 5 (`pinjambarang-frontend`)
- **Backend**: NestJS + Prisma ORM + JWT Auth + Bcrypt + Helmet + Throttler (`pinjambarang-backend`)
- **Database**: PostgreSQL
- **Testing**: Vitest (Unit Testing dengan pola *Arrange-Act-Assert*)

---

## Cara Menjalankan Proyek

### 1. Backend (`pinjambarang-backend`)
```bash
cd pinjambarang-backend
npm install
# Sesuaikan DATABASE_URL & JWT_SECRET pada file .env
npm run prisma:migrate
npm run start:dev
```

### 2. Frontend (`pinjambarang-frontend`)
```bash
cd pinjambarang-frontend
npm install
npm run dev
```

### 3. Menjalankan Unit Test (Bab 12)
```bash
cd pinjambarang-frontend
npm test
```

---

## Bab 12 — Unit Testing & Kontrak Fungsi Murni

Tiga fungsi JavaScript murni dipisahkan ke dalam `pinjambarang-frontend/src/utils/itemHelpers.js` dan diuji menggunakan **Vitest** (`src/utils/itemHelpers.test.js`) dengan 12 *test case* berpola **Arrange-Act-Assert**:

1. **`filterItems(items, keyword, selectedKategori)`** — Fungsi pencarian & pemfilteran katalog
   - **Seharusnya terjadi**: Mengembalikan array baru berisi barang yang nama atau pemiliknya mengandung `keyword` (*case-insensitive*, spasi di-trim) serta sesuai dengan `selectedKategori` (atau seluruh kategori bila kosong).
   - **Tidak seharusnya terjadi**: Tidak boleh memutasi array `items` asli, tidak boleh *crash* bila `items` bernilai `null`/bukan array, dan tidak boleh meloloskan barang dari kategori berbeda.

2. **`validateItemInput(payload)`** — Fungsi validasi input form tambah/edit barang
   - **Seharusnya terjadi**: Mengembalikan `{ isValid: true, errors: [] }` jika nama minimal 3 karakter, kategori termasuk `["Elektronik", "Praktikum"]`, serta pemilik dan deskripsi terisi; atau mengembalikan daftar pesan kesalahan spesifik pada `errors` bila tidak valid.
   - **Tidak seharusnya terjadi**: Tidak boleh meloloskan teks yang hanya berisi spasi (`"   "`), tidak boleh menerima kategori di luar daftar valid, dan tidak boleh melempar *runtime error* saat `payload` bernilai `null`/`undefined`.

3. **`formatTanggalIndonesia(dateInput)`** — Fungsi pemformat tanggal katalog
   - **Seharusnya terjadi**: Mengonversi string tanggal ISO 8601 atau objek `Date` yang valid menjadi teks tanggal ringkas berbahasa Indonesia berformat `"D MMM YYYY"` (contoh: `"6 Des 2026"`).
   - **Tidak seharusnya terjadi**: Tidak boleh menampilkan `"Invalid Date"` atau `"NaN"` ke antarmuka pengguna ketika menerima nilai kosong, `null`, `undefined`, maupun string tanggal rusak (melainkan mengembalikan `"-"`).

---

## Bab 12 — Optimisasi Performa Frontend & Penjelasan Dampak

Optimisasi yang diterapkan pada `pinjambarang-frontend`:

1. **Optimisasi Gambar & Aset (`ItemCard.jsx`, `App.jsx`, `main.jsx`, `index.html`)**
   - Menambahkan atribut `loading="lazy"`, `decoding="async"`, serta dimensi eksplisit `width="400"` dan `height="200"` pada gambar kartu barang, ditambah kompresi ukuran URL gambar (`w=400&q=75`, format modern WebP/AVIF) dan `<link rel="preconnect">`.
   - Menghapus impor JavaScript Bootstrap (`bootstrap.bundle.min.js`) yang tidak digunakan sehingga ukuran bundle JS produksi terpangkas signifikan.
   - **Dampak**: Mengurangi *Cumulative Layout Shift (CLS)* hingga mendekati `0`, mempercepat *Largest Contentful Paint (LCP)*, dan memangkas *Total Blocking Time (TBT)* akibat berkurangnya unduhan gambar di luar layar (*offscreen*) serta eksekusi JS tak terpakai.

2. **Debouncing pada Input Pencarian (`src/hooks/useDebounce.js` & `App.jsx`)**
   - Menunda eksekusi pemfilteran kata kunci selama `300ms` hingga pengguna selesai mengetik.
   - **Dampak**: Mencegah pemrosesan ulang array dan *re-render* daftar kartu di setiap ketikan huruf (*keystroke*), sehingga mengetik di kolom pencarian terasa jauh lebih ringan (*Interaction to Next Paint / INP* tetap rendah).

3. **Menghindari Render Ulang Berlebihan (`useMemo`, `useCallback`, & `React.memo`)**
   - Mememoisasi hasil filter katalog (`useMemo`), menstabilkan referensi fungsi handler CRUD (`useCallback`), serta membungkus komponen `Navbar`, `SearchForm`, `AddForm`, `ItemList`, dan `ItemCard` dengan `React.memo` beserta `key={item.id}` yang stabil.
   - **Dampak**: Perubahan *state* lokal (seperti saat mengetik di kolom pencarian atau membuka modal edit satu barang) tidak memicu *re-render* ulang seluruh kartu barang lain yang datanya tidak berubah.

4. **Pemuatan Bertahap / "Load More" (`ITEMS_PER_PAGE = 6` di `App.jsx`)**
   - Membatasi jumlah item yang dirender di DOM awal sebanyak 6 kartu, dilengkapi tombol **"Muat Lebih Banyak"** apabila jumlah data lebih panjang.
   - **Dampak**: Menjaga jumlah *DOM nodes* awal tetap kecil dan mempercepat waktu render halaman pertama meskipun jumlah barang di database bertambah banyak.

### Perbandingan Skor Lighthouse (Sebelum vs Sesudah Optimisasi)

> Catatan: Simpan file tangkapan layar ke dalam folder [`docs/screenshots/`](./docs/screenshots/) sesuai nama file di bawah atau sesuaikan dengan hasil audit Chrome DevTools Anda.

| Metrik Audit (Lighthouse) | Sebelum Optimisasi | Sesudah Optimisasi |
| :--- | :---: | :---: |
| **Performance Score** | *(isi skor sebelum)* | *(isi skor sesudah)* |
| **First Contentful Paint (FCP)** | *(isi sebelum)* | *(isi sesudah)* |
| **Largest Contentful Paint (LCP)** | *(isi sebelum)* | *(isi sesudah)* |
| **Cumulative Layout Shift (CLS)** | *(isi sebelum)* | *(isi sesudah)* |

---

## Dokumentasi Screenshot (`docs/screenshots/`)

1. **Hasil Run Unit Test Vitest (Hijau / Passed)**: `docs/screenshots/01-unit-test.png`
2. **Skor Performa Lighthouse Sebelum Optimisasi**: `docs/screenshots/02-lighthouse-before.png`
3. **Skor Performa Lighthouse Sesudah Optimisasi**: `docs/screenshots/03-lighthouse-after.png`
4. **Tampilan Aplikasi Desktop**: `docs/screenshots/04-tampilan-desktop.png`
5. **Tampilan Aplikasi Mobile (Responsive)**: `docs/screenshots/05-tampilan-mobile.png`
