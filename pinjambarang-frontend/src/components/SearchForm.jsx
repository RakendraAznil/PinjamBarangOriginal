import { memo } from "react";
import { KATEGORI_OPTIONS } from "../utils/itemHelpers";

function SearchForm({
  keyword,
  onKeywordChange,
  selectedKategori,
  onKategoriChange,
}) {
  return (
    <div className="card shadow-sm p-4 mb-4">
      <h3 className="h5 text-primary mb-3">Cari Barang Kampus</h3>
      <div className="row g-3">
        <div className="col-md-6">
          <input
            type="text"
            className="form-control"
            aria-label="Cari berdasarkan nama barang atau pemilik"
            placeholder="Cari berdasarkan nama barang atau pemilik..."
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
          />
        </div>
        <div className="col-md-6">
          <select
            className="form-select"
            aria-label="Filter kategori barang"
            value={selectedKategori}
            onChange={(e) => onKategoriChange(e.target.value)}
          >
            <option value="">Semua Kategori</option>
            {KATEGORI_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

export default memo(SearchForm);
