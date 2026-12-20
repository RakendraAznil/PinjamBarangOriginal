// Alamat API backend dibaca dari environment variable Vite (build-time)
const rawApiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

// Pastikan tidak ada garis miring ganda saat digabung dengan path endpoint
export const API_URL = rawApiUrl.replace(/\/+$/, "");
