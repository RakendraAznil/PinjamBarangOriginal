import { useState, memo } from "react";
import { validateItemInput } from "../utils/itemHelpers";

function AddForm({ onAddItem, defaultPemilik = "" }) {
  const [nama, setNama] = useState("");
  const [kategori, setKategori] = useState("Elektronik");
  const [pemilik, setPemilik] = useState(defaultPemilik);
  const [deskripsi, setDeskripsi] = useState("");
  const [validationErrors, setValidationErrors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      nama: nama.trim(),
      kategori,
      pemilik: pemilik.trim(),
      deskripsi: deskripsi.trim(),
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
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card shadow-sm p-4 mb-4">
      <h3 className="h5 text-primary mb-3">Tawarkan Barang Baru</h3>

      {validationErrors.length > 0 && (
        <div className="alert alert-warning py-2 small mb-3" role="alert">
          {validationErrors.join(" ")}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label">Nama Barang</label>
            <input
              type="text"
              className="form-control"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
              minLength={3}
              placeholder="Contoh: Proyektor Epson"
            />
          </div>
          <div className="col-md-4">
            <label className="form-label">Kategori</label>
            <select
              className="form-select"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
            >
              <option value="Elektronik">Elektronik & Media</option>
              <option value="Praktikum">Alat Praktikum</option>
            </select>
          </div>
          <div className="col-md-4">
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
          <div className="col-12">
            <label className="form-label">Deskripsi Singkat</label>
            <textarea
              className="form-control"
              rows="2"
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              required
              placeholder="Kondisi atau spesifikasi barang..."
            ></textarea>
          </div>
          <div className="col-12">
            <button
              type="submit"
              className="btn btn-success"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Menyimpan..." : "+ Tambah ke Katalog"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default memo(AddForm);
