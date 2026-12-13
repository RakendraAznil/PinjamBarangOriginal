import { useState, memo } from "react";
import { KATEGORI_OPTIONS, validateItemInput } from "../utils/itemHelpers";

function AddForm({ onAddItem, onGenerateDraft, defaultPemilik = "" }) {
  // State Asisten AI (Human-in-the-Loop Draft Generator)
  const [rawAiText, setRawAiText] = useState("");
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiNotice, setAiNotice] = useState(null);
  const [aiError, setAiError] = useState("");
  const [isAiDraft, setIsAiDraft] = useState(false);

  // State Input Form Barang
  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState("Elektronik");
  const [pemilik, setPemilik] = useState(defaultPemilik);
  const [deskripsi, setDeskripsi] = useState("");
  const [status, setStatus] = useState(true);
  const [validationErrors, setValidationErrors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGenerateWithAi = async () => {
    const trimmedText = rawAiText.trim();
    setAiError("");
    setAiNotice(null);
    setValidationErrors([]);

    if (trimmedText.length < 5) {
      setAiError("Tuliskan deskripsi barang minimal 5 karakter untuk dibuatkan draf oleh AI.");
      return;
    }

    if (trimmedText.length > 500) {
      setAiError("Deskripsi teks bebas maksimal 500 karakter.");
      return;
    }

    if (typeof onGenerateDraft !== "function") {
      setAiError("Fitur pembuat draf AI belum terhubung.");
      return;
    }

    setIsGeneratingAi(true);
    try {
      const draft = await onGenerateDraft(trimmedText);

      // Prinsip Human-in-the-Loop: HANYA mengisi state form sebagai draf (TIDAK langsung POST /items)
      setNama(typeof draft.nama === "string" ? draft.nama : "");
      setKategori(typeof draft.kategori === "string" ? draft.kategori : "Lainnya");
      setDeskripsi(typeof draft.deskripsi === "string" ? draft.deskripsi : "");
      setStatus(typeof draft.status === "boolean" ? draft.status : true);
      setIsAiDraft(true);

      if (draft.isFallback) {
        setAiNotice({
          type: "warning",
          message:
            draft.warning ||
            "Sebagian field diisi dengan nilai fallback aman. Mohon periksa dan sesuaikan draf di bawah sebelum menekan tombol Simpan.",
        });
      } else {
        setAiNotice({
          type: "info",
          message:
            "Draf berhasil disusun oleh AI dan belum disimpan ke database. Silakan periksa atau edit isian form di bawah, lalu klik \"Simpan ke Katalog\" untuk mengonfirmasi.",
        });
      }
    } catch (err) {
      setAiError(
        err?.message ||
          "Layanan AI gagal memproses draf barang. Anda tetap dapat mengisi form secara manual di bawah.",
      );
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      nama: nama.trim(),
      kategori,
      pemilik: pemilik.trim(),
      deskripsi: deskripsi.trim(),
      status,
    };

    const validation = validateItemInput(payload);
    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      return;
    }

    setValidationErrors([]);
    setIsSubmitting(true);
    try {
      const success = await onAddItem(payload);
      if (success) {
        setNama("");
        setDeskripsi("");
        setStatus(true);
        setRawAiText("");
        setAiNotice(null);
        setAiError("");
        setIsAiDraft(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card shadow-sm p-4 mb-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h3 className="h5 text-primary mb-0">Tawarkan Barang Baru</h3>
        {isAiDraft && (
          <span className="badge bg-info text-dark">
            Draf AI — Menunggu Konfirmasi Anda
          </span>
        )}
      </div>

      {/* Panel AI Item Draft Generator (Human-in-the-Loop) */}
      <div className="bg-light border rounded-3 p-3 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-1 mb-2">
          <label
            htmlFor="ai-raw-text"
            className="form-label fw-semibold text-dark mb-0"
          >
            Buat Draf Cepat dengan AI
          </label>
          <span className="text-muted small">{rawAiText.length}/500 karakter</span>
        </div>
        <p className="text-muted small mb-2">
          Ceritakan barang Anda dengan kalimat bebas. AI hanya akan mengisi draf
          pada form di bawah—data baru tersimpan setelah Anda memeriksanya dan
          menekan tombol <strong>Simpan ke Katalog</strong>.
        </p>

        <textarea
          id="ai-raw-text"
          className="form-control mb-2"
          rows="2"
          maxLength={500}
          value={rawAiText}
          onChange={(e) => setRawAiText(e.target.value)}
          disabled={isGeneratingAi}
          placeholder="Contoh: Saya punya tenda camping Eiger kapasitas 4 orang double layer anti hujan kondisi mulus lengkap pasak, siap dipinjam..."
        ></textarea>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <button
            type="button"
            className="btn btn-outline-primary btn-sm fw-semibold"
            onClick={handleGenerateWithAi}
            disabled={isGeneratingAi || isSubmitting}
          >
            {isGeneratingAi ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Membuat Draf dengan AI...
              </>
            ) : (
              "Buat Draf dengan AI"
            )}
          </button>
          {rawAiText && !isGeneratingAi && (
            <button
              type="button"
              className="btn btn-link btn-sm text-secondary text-decoration-none"
              onClick={() => {
                setRawAiText("");
                setAiError("");
                setAiNotice(null);
              }}
            >
              Bersihkan Teks AI
            </button>
          )}
        </div>

        {aiError && (
          <div className="alert alert-danger py-2 small mt-3 mb-0" role="alert">
            <strong>Gagal Membuat Draf AI:</strong> {aiError}
          </div>
        )}

        {aiNotice && (
          <div
            className={`alert ${aiNotice.type === "warning" ? "alert-warning" : "alert-info"} py-2 small mt-3 mb-0`}
            role="status"
          >
            <strong>
              {aiNotice.type === "warning"
                ? "Perhatian (Fallback Normalisasi): "
                : "Draf Siap Diperiksa: "}
            </strong>
            {aiNotice.message}
          </div>
        )}
      </div>

      {validationErrors.length > 0 && (
        <div className="alert alert-warning py-2 small mb-3" role="alert">
          {validationErrors.join(" ")}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-3">
            <label className="form-label">Nama Barang</label>
            <input
              type="text"
              className="form-control"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
              minLength={3}
              maxLength={100}
              placeholder="Contoh: Proyektor Epson"
            />
          </div>
          <div className="col-md-3">
            <label className="form-label">Kategori</label>
            <select
              className="form-select"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
            >
              {KATEGORI_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label">Nama Pemilik</label>
            <input
              type="text"
              className="form-control"
              value={pemilik}
              onChange={(e) => setPemilik(e.target.value)}
              required
              placeholder="Nama Anda"
            />
          </div>
          <div className="col-md-3">
            <label className="form-label">Status Ketersediaan</label>
            <select
              className="form-select"
              value={status ? "tersedia" : "dipinjam"}
              onChange={(e) => setStatus(e.target.value === "tersedia")}
            >
              <option value="tersedia">Tersedia</option>
              <option value="dipinjam">Sedang Dipinjam</option>
            </select>
          </div>
          <div className="col-12">
            <label className="form-label">Deskripsi Singkat</label>
            <textarea
              className="form-control"
              rows="2"
              maxLength={300}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              required
              placeholder="Kondisi atau spesifikasi barang..."
            ></textarea>
          </div>
          <div className="col-12 d-flex flex-wrap align-items-center gap-2">
            <button
              type="submit"
              className="btn btn-success"
              disabled={isSubmitting || isGeneratingAi}
            >
              {isSubmitting ? "Menyimpan..." : "Simpan ke Katalog"}
            </button>
            {isAiDraft && (
              <span className="text-muted small">
                Periksa kembali isian draf di atas sebelum menekan tombol simpan.
              </span>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

export default memo(AddForm);
