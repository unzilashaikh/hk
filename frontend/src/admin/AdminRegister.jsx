import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api, getAdminToken, setAdminToken } from '../api/client';
import logoBg from '../assets/logobg.png';
import './admin.css';

export default function AdminRegister() {
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);
  const [form, setForm] = useState({
    username: '',
    password: '',
    confirm: '',
    name: '',
    email: '',
    setupKey: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .adminSetupStatus()
      .then(setStatus)
      .catch((e) => setError(e.message));
  }, []);

  if (getAdminToken()) {
    return <Navigate to="/admin" replace />;
  }

  const needsKey = status?.needsSetupKey && !status?.canRegister;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await api.adminRegister({
        username: form.username,
        password: form.password,
        name: form.name,
        email: form.email,
        setupKey: form.setupKey || undefined,
      });
      setAdminToken(res.token);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!status && !error) {
    return (
      <div className="admin-login-page">
        <div className="admin-login-card">
          <p className="admin-muted">Loading…</p>
        </div>
      </div>
    );
  }

  if (status && status.hasAdmins && !status.canRegister && !needsKey) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <img src={logoBg} alt="HK Herbals" className="admin-login-logo" />
        <h1>Create admin account</h1>
        <p>
          {status?.canRegister
            ? 'First-time setup — this account is saved in MongoDB.'
            : 'Create another admin (setup key required).'}
        </p>
        {error && <div className="admin-alert admin-alert-error">{error}</div>}
        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label>
            Full name
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
            />
          </label>
          <label>
            Username <em className="admin-required">*</em>
            <input
              type="text"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              autoComplete="username"
              placeholder="e.g. hkherbal_admin"
              required
              minLength={3}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="contact.hkherbal@gmail.com"
            />
          </label>
          <label>
            Password <em className="admin-required">*</em>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="new-password"
              placeholder="Min. 6 characters"
              required
              minLength={6}
            />
          </label>
          <label>
            Confirm password <em className="admin-required">*</em>
            <input
              type="password"
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              autoComplete="new-password"
              required
              minLength={6}
            />
          </label>
          {needsKey && (
            <label>
              Setup key <em className="admin-required">*</em>
              <input
                type="password"
                value={form.setupKey}
                onChange={(e) => setForm({ ...form, setupKey: e.target.value })}
                placeholder="From backend .env ADMIN_SETUP_KEY"
                required
              />
            </label>
          )}
          <button
            type="submit"
            className="admin-btn admin-login-submit"
            disabled={loading}
          >
            {loading ? 'Creating account…' : 'Create admin account'}
          </button>
        </form>
        <p className="admin-login-hint">
          Already have an account? <Link to="/admin/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
