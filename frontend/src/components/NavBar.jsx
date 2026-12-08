import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isAuthenticated = Boolean(token);
  const isAgent = role === 'agent';

  const handleLogout = () => {
    setMenuOpen(false);
    navigate('/', { replace: true, state: null });
    logout();
  };

  const closeMenu = () => setMenuOpen(false);
  const isActive = (path) => location.pathname === path;

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link
          to={isAuthenticated ? (isAgent ? '/agent' : '/my-parcels') : '/'}
          className="navbar__brand"
          onClick={closeMenu}
        >
          <span className="navbar__logo" aria-hidden="true">
            SP
          </span>
          <span className="navbar__brand-text">
            <strong>SwiftParcel</strong>
            <small>Courier Booking &amp; Tracking</small>
          </span>
        </Link>

        <button
          type="button"
          className="navbar__toggle"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`navbar__nav ${menuOpen ? 'is-open' : ''}`}>
          <div className="navbar__links">
            <Link
              to="/"
              onClick={closeMenu}
              className={`navbar__link ${isActive('/') ? 'is-active' : ''}`}
            >
              {isAuthenticated ? 'Home' : 'Home / Login'}
            </Link>

            {isAuthenticated && (
              <>
                <Link
                  to="/book"
                  onClick={closeMenu}
                  className={`navbar__link ${isActive('/book') ? 'is-active' : ''}`}
                >
                  Book Parcel
                </Link>
                <Link
                  to="/my-parcels"
                  onClick={closeMenu}
                  className={`navbar__link ${isActive('/my-parcels') ? 'is-active' : ''}`}
                >
                  My Parcels
                </Link>
              </>
            )}

            {isAuthenticated && isAgent && (
              <Link
                to="/agent"
                onClick={closeMenu}
                className={`navbar__link ${isActive('/agent') ? 'is-active' : ''}`}
              >
                Agent Panel
              </Link>
            )}
          </div>

          {isAuthenticated && customer && (
            <div className="navbar__user">
              <div className="navbar__user-info">
                <span className="navbar__user-name">{customer.name}</span>
                <span
                  className={`role-pill ${
                    isAgent ? 'role-pill--agent' : 'role-pill--customer'
                  }`}
                >
                  {isAgent ? 'Agent' : 'Customer'}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

export default NavBar;
