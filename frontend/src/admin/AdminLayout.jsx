import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { clearAdminToken } from '../api/client';
import logoBg from '../assets/logobg.png';
import './admin.css';

const NAV = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/gallery', label: 'Gallery' },
  { to: '/admin/cinematic', label: 'Home showcase' },
  { to: '/admin/messages', label: 'Messages' },
  { to: '/admin/settings', label: 'Settings' },
];

export default function AdminLayout() {
  const navigate = useNavigate();

  function logout() {
    clearAdminToken();
    navigate('/admin/login');
  }

  return (
    <div className="admin-root">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <img src={logoBg} alt="HK Herbals" className="admin-brand-logo" />
          <div>
            <strong>HK Herbals</strong>
            <small>Admin panel</small>
          </div>
        </div>
        <nav>
          <ul className="admin-nav">
            {NAV.map(({ to, label, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="admin-sidebar-footer">
          <a href="/" target="_blank" rel="noreferrer">
            View website
          </a>
          <button type="button" onClick={logout}>
            Logout
          </button>
        </div>
      </aside>
      <div className="admin-main">
        <Outlet />
      </div>
    </div>
  );
}
