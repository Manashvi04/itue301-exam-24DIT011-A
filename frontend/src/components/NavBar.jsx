import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/");
  };

  return (
    <header className="site-header">
      <nav className="nav-shell" aria-label="Main navigation">
        <Link className="brand" to={role === "doctor" ? "/doctor" : user ? "/book" : "/"} onClick={() => setMenuOpen(false)}>
          <span className="brand-mark" aria-hidden="true">M</span>
          <span>Medi<span>Slot</span><small>CARE, MADE SIMPLE</small></span>
        </Link>
        {user && <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-label="Toggle navigation" onClick={() => setMenuOpen((open) => !open)}><span /><span /><span /></button>}
        {user && <div className={`nav-content ${menuOpen ? "is-open" : ""}`}>
          <div className="nav-links">
            {role === "patient" && <>
              <NavLink to="/book" onClick={() => setMenuOpen(false)}>Book appointment</NavLink>
              <NavLink to="/my-appointments" onClick={() => setMenuOpen(false)}>My appointments</NavLink>
            </>}
            {role === "doctor" && <NavLink to="/doctor" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>}
          </div>
          <div className="nav-account"><span className="avatar" aria-hidden="true">{(user.name || role || "U").charAt(0).toUpperCase()}</span><span className="account-copy"><strong>{user.name || "Welcome"}</strong><small>{role === "doctor" ? "Doctor" : "Patient"}</small></span><button className="button-quiet" onClick={handleLogout}>Log out</button></div>
        </div>}
      </nav>
    </header>
  );
}
