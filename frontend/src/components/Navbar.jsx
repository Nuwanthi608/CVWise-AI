import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    close();
    navigate("/");
  };

  return (
    <header className="cwn">
      <div className="cwn-inner">
        <Link to="/" className="cwn-logo" onClick={close}>
          <span className="cwn-logo-mark">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
              <path d="M14 3v5h5" />
              <path d="m9 14 2 2 4-4" />
            </svg>
          </span>
          <span>CVWise AI</span>
        </Link>

        <button
          className="cwn-toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "✕" : "☰"}
        </button>

        <nav className={`cwn-links ${open ? "open" : ""}`}>
          <NavLink to="/" end onClick={close}>
            Home
          </NavLink>

          {user ? (
            <>
              <NavLink to="/dashboard" onClick={close}>
                Dashboard
              </NavLink>
              <NavLink to="/history" onClick={close}>
                History
              </NavLink>
              <Link to="/review" className="cwn-btn cwn-btn-primary" onClick={close}>
                Review a resume
              </Link>
              <div className="cwn-user">
                <span className="cwn-avatar">{user.name?.[0]?.toUpperCase() || "U"}</span>
                <span className="cwn-name">{user.name?.split(" ")[0]}</span>
                <button className="cwn-btn cwn-btn-ghost" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/#features" onClick={close}>
                Features
              </Link>
              <Link to="/#how-it-works" onClick={close}>
                How it works
              </Link>
              <Link to="/#faq" onClick={close}>
                FAQ
              </Link>
              <Link to="/login" className="cwn-btn cwn-btn-ghost" onClick={close}>
                Login
              </Link>
              <Link to="/register" className="cwn-btn cwn-btn-primary" onClick={close}>
                Sign up free
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}