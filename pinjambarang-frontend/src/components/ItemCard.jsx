import { memo } from "react";
import { formatTanggalIndonesia } from "../utils/itemHelpers";

function ItemCard({ item, onEdit, onDelete, onToggleStatus }) {
  return (
    <div className="col">
      <div className="card h-100 shadow-sm position-relative">
        <span
          className={`badge position-absolute top-0 end-0 m-2 ${item.status ? "bg-success" : "bg-secondary"}`}
        >
          {item.status ? "Tersedia" : "Dipinjam"}
        </span>
        <img
          src={item.gambar}
          className="card-img-top"
          width="400"
          height="200"
          loading="lazy"
          decoding="async"
          style={{ height: "200px", objectFit: "cover" }}
          alt={item.nama}
        />
        <div className="card-body d-flex flex-column">
          <div className="d-flex justify-content-between align-items-start mb-1 gap-2">
            <h5 className="card-title mb-0">{item.nama}</h5>
            <span className="badge bg-light text-primary border">
              {item.kategori}
            </span>
          </div>
          <p className="text-muted small mb-1">
            <strong>Pemilik:</strong> {item.pemilik} &bull;{" "}
            <span>{formatTanggalIndonesia(item.createdAt)}</span>
          </p>
          <p className="card-text text-muted small mb-3">{item.deskripsi}</p>

          <div className="mt-auto d-flex flex-wrap gap-2">
            <button
              type="button"
              className={`btn btn-sm flex-grow-1 ${item.status ? "btn-outline-warning" : "btn-outline-success"}`}
              onClick={() => onToggleStatus(item)}
            >
              {item.status ? "Pinjamkan" : "Kembalikan"}
            </button>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => onEdit(item)}
            >
              Edit
            </button>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              onClick={() => onDelete(item)}
            >
              Hapus
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(ItemCard);
