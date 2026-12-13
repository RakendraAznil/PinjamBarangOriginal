import {
  IsString,
  IsNotEmpty,
  MinLength,
  IsIn,
  IsOptional,
  IsBoolean,
} from 'class-validator';

export const VALID_ITEM_CATEGORIES = [
  'Elektronik',
  'Praktikum',
  'Olahraga',
  'Alat Musik',
  'Buku & Belajar',
  'Camping & Outdoor',
  'Peralatan Rumah',
  'Lainnya',
] as const;

export type ValidItemCategory = (typeof VALID_ITEM_CATEGORIES)[number];

export class CreateItemDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3, { message: 'Nama barang minimal harus 3 karakter.' })
  nama: string;

  @IsString()
  @IsIn([...VALID_ITEM_CATEGORIES], {
    message: `Kategori harus salah satu dari: ${VALID_ITEM_CATEGORIES.join(', ')}.`,
  })
  kategori: string;

  @IsString()
  @IsNotEmpty()
  pemilik: string;

  @IsString()
  @IsNotEmpty()
  deskripsi: string;

  @IsOptional()
  @IsBoolean()
  status?: boolean;

  @IsOptional()
  @IsString()
  gambar?: string;
}