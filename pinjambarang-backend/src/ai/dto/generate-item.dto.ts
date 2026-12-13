import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class GenerateItemDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({
    message: 'Deskripsi teks bebas (rawText) harus berupa string.',
  })
  @IsNotEmpty({
    message: 'Deskripsi teks bebas (rawText) tidak boleh kosong.',
  })
  @MinLength(5, {
    message: 'Deskripsi teks bebas minimal harus 5 karakter.',
  })
  @MaxLength(500, {
    message: 'Deskripsi teks bebas maksimal 500 karakter.',
  })
  rawText: string;
}
