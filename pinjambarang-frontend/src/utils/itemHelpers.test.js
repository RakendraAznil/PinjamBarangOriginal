import { describe, it, expect } from "vitest";
import {
  filterItems,
  validateItemInput,
  formatTanggalIndonesia,
  KATEGORI_VALID,
} from "./itemHelpers";

describe("1. filterItems - Fungsi Filter & Pencarian Katalog", () => {
  const sampleItems = [
    {
      id: 1,
      nama: "Proyektor Epson EB-X500",
      kategori: "Elektronik",
      pemilik: "Budi Santoso",
    },
    {
      id: 2,
      nama: "Mikroskop Binokuler",
      kategori: "Praktikum",
      pemilik: "Siti Aminah",
    },
    {
      id: 3,
      nama: "Kamera Mirrorless Sony",
      kategori: "Elektronik",
      pemilik: "Rakendra",
    },
  ];

  it("mengembalikan item yang cocok berdasarkan keyword secara case-insensitive (happy path)", () => {
    // Arrange
    const keyword = "  proyektor  ";
    const kategori = "";

    // Act
    const result = filterItems(sampleItems, keyword, kategori);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].nama).toBe("Proyektor Epson EB-X500");
  });

  it("menyaring item berdasarkan kombinasi keyword pemilik dan kategori sekaligus (happy path)", () => {
    // Arrange
    const keyword = "rakendra";
    const kategori = "Elektronik";

    // Act
    const result = filterItems(sampleItems, keyword, kategori);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(3);
  });

  it("mengembalikan array kosong jika tidak ada item yang cocok tanpa memutasi array asli (edge case)", () => {
    // Arrange
    const originalCopy = [...sampleItems];

    // Act
    const result = filterItems(sampleItems, "Osiloskop", "Praktikum");

    // Assert
    expect(result).toEqual([]);
    expect(sampleItems).toEqual(originalCopy);
  });

  it("mengembalikan array kosong dengan aman saat input items bernilai null atau bukan array (invalid input)", () => {
    // Arrange
    const invalidItems = null;

    // Act
    const result = filterItems(invalidItems, "kamera", "Elektronik");

    // Assert
    expect(result).toEqual([]);
  });
});

describe("2. validateItemInput - Fungsi Validasi Form Barang", () => {
  it("meloloskan data barang yang lengkap dan valid (happy path)", () => {
    // Arrange
    const validPayload = {
      nama: "Kamera DSLR Canon",
      kategori: "Elektronik",
      pemilik: "Andi Wijaya",
      deskripsi: "Kondisi mulus lengkap dengan baterai cadangan.",
    };

    // Act
    const result = validateItemInput(validPayload);

    // Assert
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("menolak nama barang yang kurang dari 3 karakter atau hanya berisi spasi (edge case)", () => {
    // Arrange
    const shortNamePayload = {
      nama: "   AB   ",
      kategori: "Praktikum",
      pemilik: "Rina",
      deskripsi: "Alat ukur laboratorium.",
    };

    // Act
    const result = validateItemInput(shortNamePayload);

    // Assert
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain("Nama barang minimal harus 3 karakter.");
  });

  it("menolak kategori yang tidak terdaftar di sistem (invalid input)", () => {
    // Arrange
    const invalidCategoryPayload = {
      nama: "Gitar Akustik",
      kategori: "Musik",
      pemilik: "Dimas",
      deskripsi: "Gitar kayu kondisi baik.",
    };

    // Act
    const result = validateItemInput(invalidCategoryPayload);

    // Assert
    expect(result.isValid).toBe(false);
    expect(result.errors).toContain(
      `Kategori harus salah satu dari: ${KATEGORI_VALID.join(", ")}.`,
    );
  });

  it("meloloskan kategori baru hasil perluasan katalog seperti Camping & Outdoor (happy path)", () => {
    // Arrange
    const outdoorPayload = {
      nama: "Tenda Dome Eiger 4P",
      kategori: "Camping & Outdoor",
      pemilik: "Dimas",
      deskripsi: "Tenda double layer anti hujan lengkap pasak.",
    };

    // Act
    const result = validateItemInput(outdoorPayload);

    // Assert
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("menangani payload null atau undefined tanpa melempar runtime error (invalid input)", () => {
    // Arrange
    const emptyPayload = null;

    // Act
    const result = validateItemInput(emptyPayload);

    // Assert
    expect(result.isValid).toBe(false);
    expect(result.errors).toEqual(["Data barang tidak boleh kosong."]);
  });
});

describe("3. formatTanggalIndonesia - Fungsi Format Tanggal Katalog", () => {
  it("memformat string ISO 8601 valid menjadi tanggal ringkas Bahasa Indonesia (happy path)", () => {
    // Arrange
    const isoString = "2026-12-06T08:30:00.000Z";

    // Act
    const formatted = formatTanggalIndonesia(isoString);

    // Assert
    expect(formatted).toBe("6 Des 2026");
  });

  it("memformat instance objek Date secara konsisten (happy path)", () => {
    // Arrange
    const dateObj = new Date(Date.UTC(2026, 4, 15)); // 15 Mei 2026

    // Act
    const formatted = formatTanggalIndonesia(dateObj);

    // Assert
    expect(formatted).toBe("15 Mei 2026");
  });

  it("mengembalikan tanda strip '-' saat diberikan string tanggal yang tidak valid (invalid input)", () => {
    // Arrange
    const brokenDate = "bukan-tanggal-valid";

    // Act
    const formatted = formatTanggalIndonesia(brokenDate);

    // Assert
    expect(formatted).toBe("-");
    expect(formatted).not.toContain("Invalid Date");
  });

  it("mengembalikan tanda strip '-' saat diberikan nilai kosong, null, atau boolean (edge case)", () => {
    // Arrange
    const emptyInputs = [null, undefined, "", true];

    // Act
    const results = emptyInputs.map((val) => formatTanggalIndonesia(val));

    // Assert
    expect(results).toEqual(["-", "-", "-", "-"]);
  });
});
