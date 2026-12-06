import { memo } from "react";

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm w-100">
      <div className="container d-flex justify-content-between align-items-center">
        <a className="navbar-brand fw-bold" href="/">
          PinjamBarang
        </a>

        {user && (
          <div className="d-flex align-items-center gap-3">
            <span className="text-white small d-none d-sm-inline">
              Halo, <strong>{user.nama}</strong> ({user.email})
            </span>
            <button
              type="button"
              className="btn btn-outline-light btn-sm fw-semibold"
              onClick={onLogout}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

export default memo(Navbar);
