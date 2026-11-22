-- CreateTable
CREATE TABLE "Item" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "pemilik" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "gambar" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Item_pkey" PRIMARY KEY ("id")
);
