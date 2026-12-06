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

### 3. Menjalankan Unit Test (12)
```bash
cd pinjambarang-frontend
npm test
```

---


