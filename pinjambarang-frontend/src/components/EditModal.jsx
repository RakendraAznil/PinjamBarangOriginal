import { useState } from "react";
import { KATEGORI_OPTIONS, validateItemInput } from "../utils/itemHelpers";

export default function EditModal({ item, onClose, onSave }) {
  const [nama, setNama] = useState(item.nama);
  const [kategori, setKategori] = useState(item.kategori);
  const [pemilik, setPemilik] = useState(item.pemilik);
  const [deskripsi, setDeskripsi] = useState(item.deskripsi);
  const [status, setStatus] = useState(item.status);
  const [validationErrors, setValidationErrors] = useState([]);
  const [saving, setSaving] = useState(false);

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
    setSaving(true);
    try {
      const ok = await onSave(item.id, payload);
      if (ok) {
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal d-block"
      tabIndex="-1"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content shadow">
          <div className="modal-header">
            <h5 className="modal-title fw-bold text-primary">
              Edit Barang #{item.id}
            </h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Tutup"
              onClick={onClose}
            ></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {validationErrors.length > 0 && (
                <div className="alert alert-warning py-2 small" role="alert">
                  {validationErrors.join(" ")}
                </div>
              )}

              <div className="mb-3">
                <label className="form-label">Nama Barang</label>
                <input
                  type="text"
                  className="form-control"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  required
                  minLength={3}
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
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

                <div className="col-6">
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
              </div>

              <div className="mb-3">
                <label className="form-label">Nama Pemilik</label>
                <input
                  type="text"
                  className="form-control"
                  value={pemilik}
                  onChange={(e) => setPemilik(e.target.value)}
                  required
                />
              </div>

              <div className="mb-2">
                <label className="form-label">Deskripsi</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  required
                ></textarea>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
              >
                Batal
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
