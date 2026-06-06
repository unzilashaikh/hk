import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { NAV_LINKS } from '../config';
import logoBg from '../assets/logobg.png';
import { useSettings } from '../context/SettingsContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const settings = useSettings();
  const { itemCount } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand" onClick={() => setOpen(false)}>
          <img
            src={logoBg}
            alt={settings.brand_name}
            className="navbar-logo"
            decoding="async"
          />
          <span className="navbar-title">
            <strong>{settings.brand_name}</strong>
            <small>{settings.tagline}</small>
          </span>
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          aria-expanded={open}
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`navbar-nav${open ? ' is-open' : ''}`}>
          {NAV_LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              onClick={() => setOpen(false)}
            >
              {label}
            </NavLink>
          ))}
          <Link
            to="/cart"
            className="navbar-cart"
            onClick={() => setOpen(false)}
            aria-label={`Cart, ${itemCount} items`}
          >
            <svg className="navbar-cart-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zm10 0c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2zM7.16 14l.84-2h8.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1 1 0 0 0 20.01 3H6.21l-.94-2H1v2h2l3.6 7.59-1.35 2.44C4.52 13.37 5.48 15 7 15h12v-2H7.42c-.14 0-.25-.11-.26-.25z"
                fill="currentColor"
              />
            </svg>
            Cart
            {itemCount > 0 && <span className="navbar-cart-badge">{itemCount}</span>}
          </Link>
        </nav>
      </div>
    </header>
  );
}
