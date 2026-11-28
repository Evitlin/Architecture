import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { IconBuilding, IconClose, IconHome, IconMenu, IconStyles, IconUser } from './Icons';

export function Layout() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand" onClick={close}>
            <span className="brand-mark">PAVELDAS</span>
            <span className="brand-tag">Lietuvos architektūros archyvas</span>
          </Link>

          <button
            type="button"
            className="hamburger"
            aria-label={open ? 'Uždaryti meniu' : 'Atidaryti meniu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>

          <nav className={`site-nav ${open ? 'is-open' : ''}`}>
            <NavLink to="/" end onClick={close}>
              <IconHome /> Pradžia
            </NavLink>
            <NavLink to="/buildings" onClick={close}>
              <IconBuilding /> Pastatai
            </NavLink>
            <NavLink to="/styles" onClick={close}>
              <IconStyles /> Stiliai
            </NavLink>
            {isAuthenticated && !isAdmin && (
              <NavLink to="/activity" onClick={close}>
                <IconUser /> Mano veikla
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" onClick={close}>
                Admin
              </NavLink>
            )}
            {isAuthenticated ? (
              <button
                type="button"
                className="nav-cta"
                onClick={async () => {
                  close();
                  await logout();
                }}
              >
                Atsijungti ({user?.username})
              </button>
            ) : (
              <NavLink to="/login" className="nav-cta" onClick={close}>
                Prisijungti
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div>
            <p className="footer-brand">PAVELDAS</p>
            <p className="footer-copy">
              Redakcinis archyvas apie Lietuvos pastatus, stilius ir žmonių įspūdžius.
            </p>
          </div>
          <div className="footer-links">
            <Link to="/buildings">Archyvas</Link>
            <Link to="/styles">Periodai</Link>
            <Link to="/register">Registracija</Link>
          </div>
          <p className="footer-meta">© {new Date().getFullYear()} Architecture Catalog</p>
        </div>
      </footer>
    </div>
  );
}
