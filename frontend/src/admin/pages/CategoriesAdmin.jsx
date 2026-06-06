import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useSiteData } from '../../context/SiteDataContext';
import { getCategoryName } from '../../data/categoryHelpers';
import { mediaUrl } from '../../utils/mediaUrl';
import ImageUploadField from '../components/ImageUploadField';
import MultiImageUploadField from '../components/MultiImageUploadField';
import AdminPageShell from './AdminPageShell';

const emptyCategory = {
  id: '',
  name: '',
  image: '',
  images: [],
};

function slugify(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function normalizeList(categories) {
  if (!categories?.length) return [];
  return categories.map((c, i) => {
    if (typeof c === 'string') {
      return { id: slugify(c) || `category-${i}`, name: c, image: '', images: [] };
    }
    const images = Array.isArray(c.images) && c.images.length ? c.images : c.image ? [c.image] : [];
    return {
      id: c.id || slugify(c.name) || `category-${i}`,
      name: c.name || '',
      image: c.image || images[0] || '',
      images,
    };
  });
}

export default function CategoriesAdmin() {
  const { categories, refresh } = useSiteData();
  const [list, setList] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyCategory);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setList(normalizeList(categories));
  }, [categories]);

  function openAdd() {
    setForm(emptyCategory);
    setModal('add');
    setError('');
  }

  function openEdit(cat) {
    setForm({
      id: cat.id,
      name: cat.name,
      image: cat.image || '',
      images: cat.images || [],
    });
    setModal(cat.id);
    setError('');
  }

  async function persistCategories(nextList) {
    await api.adminUpdateCategories(nextList);
    await refresh();
  }

  async function save(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Category name is required');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    const images = [...(form.images || [])];
    if (form.image && !images.includes(form.image)) images.unshift(form.image);
    const entry = {
      id: form.id || slugify(form.name),
      name: form.name.trim(),
      image: images[0] || form.image || '',
      images,
    };
    try {
      let next;
      if (modal === 'add') {
        next = [...list, entry];
        setSuccess('Category added');
      } else {
        next = list.map((c) => (c.id === modal ? entry : c));
        setSuccess('Category updated');
      }
      await persistCategories(next);
      setModal(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    if (!confirm('Delete this category? Products using it will stay unchanged.')) return;
    try {
      const next = list.filter((c) => c.id !== id);
      await persistCategories(next);
      setSuccess('Category removed');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AdminPageShell title="Categories">
      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      <div className="admin-panel">
        <p className="admin-panel-desc">
          Product sections on the website use these categories. Upload a main image and extra photos
          for each line.
        </p>
        <button type="button" className="admin-btn admin-btn-primary" onClick={openAdd}>
          + Add category
        </button>

        <div className="admin-table-wrap admin-mt-1">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Preview</th>
                <th>Name</th>
                <th>Photos</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 && (
                <tr>
                  <td colSpan={4} className="admin-muted">
                    No categories yet. Add your first product line above.
                  </td>
                </tr>
              )}
              {list.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    {cat.image ? (
                      <img
                        src={mediaUrl(cat.image)}
                        alt=""
                        className="admin-table-thumb"
                      />
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>{getCategoryName(cat)}</td>
                  <td>{cat.images?.length || (cat.image ? 1 : 0)}</td>
                  <td>
                    <div className="admin-actions">
                      <button
                        type="button"
                        className="admin-btn admin-btn-ghost admin-btn-sm"
                        onClick={() => openEdit(cat)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger admin-btn-sm"
                        onClick={() => remove(cat.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="admin-modal-backdrop" onClick={() => setModal(null)}>
          <div className="admin-modal admin-modal-wide" onClick={(e) => e.stopPropagation()}>
            <h3>{modal === 'add' ? 'Add category' : 'Edit category'}</h3>
            <form className="admin-form" onSubmit={save}>
              <label>
                Category name
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Herbal Hair Oil"
                  required
                />
              </label>

              <ImageUploadField
                label="Main category image"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
              />

              <MultiImageUploadField
                label="More category images"
                value={form.images}
                onChange={(images) => setForm({ ...form, images })}
              />

              <div className="admin-actions">
                <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
                  Save
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn-ghost"
                  onClick={() => setModal(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminPageShell>
  );
}
