import { useState } from "react";
import { API_URL } from "../lib/api";

const API_BASE_URL = API_URL;

export default function AuthForm({ onLoginSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const switchMode = (targetMode) => {
    setMode(targetMode);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      if (mode === "register") {
        const res = await fetch(`${API_BASE_URL}/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nama, email, password }),
        });

        const data = await res.json();
        if (!res.ok) {
          const msg = Array.isArray(data.message)
            ? data.message.join(" ")
            : data.message || "Pendaftaran gagal.";
          throw new Error(msg);
        }

        setSuccessMsg(
          "Pendaftaran berhasil! Silakan masuk menggunakan akun Anda.",
        );
        setPassword("");
        setMode("login");
      } else {
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();

        if (res.status === 429) {
          throw new Error(
            "Terlalu banyak percobaan masuk. Silakan tunggu 1 menit lalu coba lagi.",
          );
        }

        if (!res.ok) {
          const msg = Array.isArray(data.message)
            ? data.message.join(" ")
            : data.message || "Email atau password salah.";
          throw new Error(msg);
        }

        onLoginSuccess(data.accessToken, data.user);
      }
    } catch (err) {
      setErrorMsg(err.message || "Gagal menghubungi server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center my-5">
      <div className="col-12 col-md-6 col-lg-5">
        <div className="card shadow-sm border-0 rounded-3">
          <div className="card-header bg-white border-bottom-0 pt-4 px-4">
            <ul className="nav nav-pills nav-fill bg-light rounded p-1">
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link fw-semibold ${mode === "login" ? "active" : "text-secondary"}`}
                  onClick={() => switchMode("login")}
                >
                  Masuk
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link fw-semibold ${mode === "register" ? "active" : "text-secondary"}`}
                  onClick={() => switchMode("register")}
                >
                  Daftar Akun
                </button>
              </li>
            </ul>
          </div>

          <div className="card-body p-4">
            <h4 className="fw-bold text-primary mb-1">
              {mode === "login" ? "Selamat Datang Kembali" : "Buat Akun Baru"}
            </h4>
            <p className="text-muted small mb-4">
              {mode === "login"
                ? "Silakan masuk ke akun Anda untuk mengakses katalog peminjaman barang."
                : "Lengkapi data di bawah ini untuk membuat akun PinjamBarang."}
            </p>

            {errorMsg && (
              <div className="alert alert-danger py-2 small" role="alert">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="alert alert-success py-2 small" role="alert">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {mode === "register" && (
                <div className="mb-3">
                  <label className="form-label fw-medium">Nama Lengkap</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Masukkan nama lengkap"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    required
                    minLength={2}
                  />
                </div>
              )}

              <div className="mb-3">
                <label className="form-label fw-medium">Alamat Email</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label fw-medium">Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 fw-semibold py-2"
                disabled={loading}
              >
                {loading
                  ? "Memproses..."
                  : mode === "login"
                    ? "Masuk"
                    : "Daftar Sekarang"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
