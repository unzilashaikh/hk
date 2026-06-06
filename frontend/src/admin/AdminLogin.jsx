import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api, getAdminToken, setAdminToken } from '../api/client';
import logoBg from '../assets/logobg.png';
import './admin.css';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (getAdminToken()) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token } = await api.adminLogin(username, password);
      setAdminToken(token);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <img src={logoBg} alt="HK Herbals" className="admin-login-logo" />
        <h1>Admin login</h1>
        <p>HK Herbals dashboard — products, gallery &amp; messages</p>
        {error && <div className="admin-alert admin-alert-error">{error}</div>}
        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label>
            Username
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              placeholder="Enter username"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              placeholder="Enter password"
              required
            />
          </label>
          <button
            type="submit"
            className="admin-btn admin-login-submit"
            disabled={loading}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="admin-login-hint">
          Accounts are stored in MongoDB.{' '}
          <Link to="/admin/register">Create admin account</Link>
        </p>
      </div>
    </div>
  );
}
