import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useSiteData } from '../../context/SiteDataContext';
import AdminPageShell from './AdminPageShell';

export default function SettingsAdmin() {
  const { settings, refresh } = useSiteData();
  const [form, setForm] = useState({ ...settings });
  useEffect(() => {
    setForm({ ...settings });
  }, [settings]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await api.adminUpdateSettings(form);
      await refresh();
      setSuccess('Settings saved — website updated');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminPageShell title="Site settings">
      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      <div className="admin-panel">
        <form className="admin-form" onSubmit={save}>
          <div className="admin-form-row">
            <label>
              Brand name
              <input
                value={form.brand_name}
                onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
              />
            </label>
            <label>
              Brand short
              <input
                value={form.brand_alt}
                onChange={(e) => setForm({ ...form, brand_alt: e.target.value })}
              />
            </label>
          </div>
          <label>
            Tagline
            <input
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </label>
          <label>
            Top announcement bar
            <input
              value={form.top_bar || ''}
              onChange={(e) => setForm({ ...form, top_bar: e.target.value })}
              placeholder="100% Natural Herbal Products | Cash on Delivery | Helpline +92-XXX"
            />
            <span className="admin-field-hint">
              Shown in the green strip above the header. Leave empty to auto-build from phone.
            </span>
          </label>
          <div className="admin-form-row">
            <label>
              Phone
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+92 327 1055360"
              />
              <span className="admin-field-hint">
                Shown on site as +92 format (e.g. 0327… becomes +92 327…).
              </span>
            </label>
            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
          </div>
          <label>
            Address
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </label>
          <label>
            Facebook URL
            <input
              value={form.social_facebook}
              onChange={(e) => setForm({ ...form, social_facebook: e.target.value })}
              placeholder="https://facebook.com/yourpage"
            />
          </label>
          <label>
            Instagram URL
            <input
              value={form.social_instagram}
              onChange={(e) => setForm({ ...form, social_instagram: e.target.value })}
              placeholder="https://instagram.com/yourpage"
            />
          </label>

          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save settings'}
          </button>
        </form>
      </div>
    </AdminPageShell>
  );
}
