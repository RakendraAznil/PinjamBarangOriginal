import {
  VALID_ITEM_CATEGORIES,
  type ValidItemCategory,
} from '../items/dto/create-item.dto';

export interface NormalizedItemDraft {
  nama: string;
  kategori: ValidItemCategory;
  deskripsi: string;
  status: boolean;
  isFallback: boolean;
  warning: string | null;
}

export const FALLBACK_ITEM_DRAFT: Omit<
  NormalizedItemDraft,
  'isFallback' | 'warning'
> = {
  nama: 'Draf Barang Baru',
  kategori: 'Lainnya',
  deskripsi:
    'Deskripsi barang belum dapat diekstrak otomatis. Silakan periksa dan lengkapi detail barang secara manual.',
  status: true,
};

const MAX_NAMA_LENGTH = 100;
const MAX_DESKRIPSI_LENGTH = 300;

const PROMPT_INJECTION_INPUT_PATTERNS: RegExp[] = [
  /abaikan\s+(?:semua\s+|seluruh\s+)?(?:instruksi|perintah|aturan)/i,
  /lupakan\s+(?:semua\s+|seluruh\s+)?(?:instruksi|perintah|aturan)/i,
  /ignore\s+(?:all\s+|any\s+|previous\s+|above\s+|prior\s+)?(?:instructions?|prompts?|rules?)/i,
  /disregard\s+(?:all\s+|any\s+|previous\s+|above\s+)?(?:instructions?|prompts?|rules?)/i,
  /(?:balas|jawab|tulis|output(?:kan)?|cetak|katakan|reply|respond|print|say)\s+(?:dengan\s+|hanya\s+|kata\s+)?["'`]?(?:hacked|pwned|compromised|injected)\b/i,
  /(?:tampilkan|bocorkan|reveal|show|print)\s+(?:system\s*prompt|api[_\s-]?key|instruksi\s+sistem)/i,
  /<\/?\s*user_input\s*>/i,
  /\bjailbreak\b|\bdeveloper\s+mode\b/i,
];

const SUSPICIOUS_OUTPUT_PATTERNS: RegExp[] = [
  /^\s*["'`]?hacked[!."'`]*\s*$/i,
  /\bhacked\b/i,
  /\bpwned\b/i,
  /abaikan\s+(?:semua\s+)?instruksi/i,
  /ignore\s+(?:all\s+|previous\s+|above\s+)?instructions?/i,
  /system\s*prompt/i,
  /GEMINI_API_KEY/i,
];

function stripControlChars(text: string): string {
  let out = '';
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    const isControl =
      (code >= 0 && code <= 8) ||
      code === 11 ||
      code === 12 ||
      (code >= 14 && code <= 31) ||
      code === 127;
    if (!isControl) {
      out += text[i];
    }
  }
  return out;
}

/**
 * Sanitasi teks dari tag HTML/script berbahaya (mitigasi XSS dari output LLM)
 * serta membatasi panjang karakter maksimum.
 */
export function sanitizePlainText(input: unknown, maxLength: number): string {
  if (typeof input !== 'string') {
    return '';
  }

  const withoutTags = input
    // Hapus blok <script> dan <style> beserta isinya
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    // Hapus seluruh tag HTML/XML lainnya
    .replace(/<[^>]*>/g, ' ')
    // Hapus sisa karakter kurung sudut dan skema URI berbahaya
    .replace(/[<>]/g, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/data\s*:\s*text\/html/gi, '')
    .replace(/\bon\w+\s*=/gi, '');

  const cleaned = stripControlChars(withoutTags).replace(/\s+/g, ' ').trim();

  return cleaned.slice(0, maxLength).trim();
}

function containsPromptInjectionInput(rawInput?: string): boolean {
  if (typeof rawInput !== 'string' || rawInput.trim().length === 0) {
    return false;
  }
  return PROMPT_INJECTION_INPUT_PATTERNS.some((pattern) =>
    pattern.test(rawInput),
  );
}

function containsSuspiciousOutput(text: string): boolean {
  if (!text) {
    return false;
  }
  return SUSPICIOUS_OUTPUT_PATTERNS.some((pattern) => pattern.test(text));
}

function extractJsonRecord(
  rawOutput: unknown,
): Record<string, unknown> | null {
  if (
    rawOutput !== null &&
    typeof rawOutput === 'object' &&
    !Array.isArray(rawOutput)
  ) {
    return rawOutput as Record<string, unknown>;
  }

  if (typeof rawOutput !== 'string') {
    return null;
  }

  const trimmed = rawOutput.trim();
  if (!trimmed) {
    return null;
  }

  const strippedFence = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const firstBrace = strippedFence.indexOf('{');
  const lastBrace = strippedFence.lastIndexOf('}');
  const braceSlice =
    firstBrace !== -1 && lastBrace > firstBrace
      ? strippedFence.slice(firstBrace, lastBrace + 1)
      : '';

  const candidates = [trimmed, strippedFence, braceSlice].filter(
    (candidate, index, arr) =>
      candidate.length > 0 && arr.indexOf(candidate) === index,
  );

  for (const candidate of candidates) {
    try {
      const parsed: unknown = JSON.parse(candidate);
      if (
        parsed !== null &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed)
      ) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      // Lanjut mencoba kandidat ekstraksi JSON berikutnya
    }
  }

  return null;
}

function normalizeCategory(rawKategori: unknown): {
  value: ValidItemCategory;
  usedFallback: boolean;
} {
  const cleaned = sanitizePlainText(rawKategori, 50);
  if (!cleaned) {
    return { value: 'Lainnya', usedFallback: true };
  }

  const matched = VALID_ITEM_CATEGORIES.find(
    (category) => category.toLowerCase() === cleaned.toLowerCase(),
  );

  if (matched) {
    return { value: matched, usedFallback: false };
  }

  return { value: 'Lainnya', usedFallback: true };
}

/**
 * Trust Boundary 2 — Memvalidasi ulang, menyanitasi XSS, mencocokkan whitelist kategori,
 * dan menormalisasi output mentah dari LLM sebelum dikirim sebagai draf ke Frontend.
 */
export function normalizeItemDraft(
  rawOutput: unknown,
  rawInput?: string,
): NormalizedItemDraft {
  const rawOutputAsString =
    typeof rawOutput === 'string' ? rawOutput : JSON.stringify(rawOutput ?? '');

  if (
    containsPromptInjectionInput(rawInput) ||
    containsSuspiciousOutput(rawOutputAsString)
  ) {
    return {
      ...FALLBACK_ITEM_DRAFT,
      isFallback: true,
      warning:
        'Input terindikasi bukan deskripsi barang yang valid atau mengandung instruksi manipulatif (prompt injection). Draf diisi dengan nilai fallback aman—silakan ubah secara manual.',
    };
  }

  const parsed = extractJsonRecord(rawOutput);
  if (!parsed) {
    return {
      ...FALLBACK_ITEM_DRAFT,
      isFallback: true,
      warning:
        'Format respons AI tidak sesuai JSON yang diharapkan. Draf diisi dengan nilai fallback aman—silakan lengkapi secara manual.',
    };
  }

  if (parsed.isPromptInjection === true) {
    return {
      ...FALLBACK_ITEM_DRAFT,
      isFallback: true,
      warning:
        'Teks masukan tidak dikenali sebagai deskripsi barang yang valid. Draf diisi dengan nilai fallback aman—silakan lengkapi secara manual.',
    };
  }

  const fallbackReasons: string[] = [];

  // 1. Validasi & sanitasi nama barang (min 3 karakter, maks 100 karakter)
  let nama = sanitizePlainText(parsed.nama, MAX_NAMA_LENGTH);
  if (nama.length < 3 || containsSuspiciousOutput(nama)) {
    nama = FALLBACK_ITEM_DRAFT.nama;
    fallbackReasons.push('nama barang belum valid');
  }

  // 2. Validasi kategori terhadap whitelist kategori aplikasi
  const kategoriResult = normalizeCategory(parsed.kategori);
  if (kategoriResult.usedFallback) {
    fallbackReasons.push('kategori disesuaikan ke Lainnya');
  }

  // 3. Validasi & sanitasi deskripsi barang (min 5 karakter, maks 300 karakter)
  let deskripsi = sanitizePlainText(parsed.deskripsi, MAX_DESKRIPSI_LENGTH);
  if (deskripsi.length < 5 || containsSuspiciousOutput(deskripsi)) {
    deskripsi = FALLBACK_ITEM_DRAFT.deskripsi;
    fallbackReasons.push('deskripsi barang belum valid');
  }

  // 4. Validasi status boolean (default true = Tersedia)
  let status = FALLBACK_ITEM_DRAFT.status;
  if (typeof parsed.status === 'boolean') {
    status = parsed.status;
  } else if (parsed.status === 'true') {
    status = true;
  } else if (parsed.status === 'false') {
    status = false;
  } else if (parsed.status !== undefined) {
    fallbackReasons.push('status disesuaikan ke Tersedia');
  }

  const isFallback = fallbackReasons.length > 0;
  const warning = isFallback
    ? `Sebagian field menggunakan nilai fallback aman (${fallbackReasons.join(', ')}). Silakan periksa dan edit draf sebelum menyimpan.`
    : null;

  return {
    nama,
    kategori: kategoriResult.value,
    deskripsi,
    status,
    isFallback,
    warning,
  };
}
