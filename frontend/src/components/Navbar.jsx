import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import Icon from "./Icon";

const LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/history", label: "History" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={close}>
          <span className="brand-mark"><Icon name="logo" size={18} /></span>
          CVWise AI
        </Link>

        <button
          className="nav-toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? "x" : "menu"} />
        </button>

        <nav className={`nav-links ${open ? "open" : ""}`}>
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} onClick={close} className={({ isActive }) => (isActive ? "active" : "")}>
              {l.label}
            </NavLink>
          ))}
          <Link to="/review" className="btn btn-primary btn-sm" onClick={close}>
            Review a resume
          </Link>
        </nav>
      </div>
    </header>
  );
}
