import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api/client';
import { getCategoryNames } from '../../data/categoryHelpers';
import { useSiteData } from '../../context/SiteDataContext';
import { mediaUrl } from '../../utils/mediaUrl';
import ImageUploadField from '../components/ImageUploadField';
import AdminPageShell from './AdminPageShell';

const emptyItem = {
  title: '',
  category: '',
  image: '',
  size: 'normal',
  caption: '',
};

const SIZES = ['normal', 'wide', 'tall', 'large'];

export default function GalleryAdmin() {
  const { gallery, categories, refresh } = useSiteData();
  const categoryOptions = useMemo(() => {
    const fromGallery = gallery.map((item) => item.category).filter(Boolean);
    const fromProducts = getCategoryNames(categories);
    return [...new Set([...fromProducts, ...fromGallery])].sort();
  }, [gallery, categories]);
  const [list, setList] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyItem);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setList(gallery);
  }, [gallery]);

  function openAdd() {
    setForm(emptyItem);
    setModal('add');
  }

  function openEdit(item) {
    setForm({
      title: item.title,
      category: item.category,
      image: item.image,
      size: item.size || 'normal',
      caption: item.caption || '',
    });
    setModal(item.id);
  }

  async function save(e) {
    e.preventDefault();
    if (!form.image) {
      setError('Please upload an image');
      return;
    }
    if (!form.category.trim()) {
      setError('Category is required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (modal === 'add') {
        await api.adminCreateGallery(form);
        setSuccess('Image added');
      } else {
        await api.adminUpdateGallery(modal, form);
        setSuccess('Image updated');
      }
      await refresh();
      setModal(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    if (!confirm('Delete this gallery item?')) return;
    try {
      await api.adminDeleteGallery(id);
      await refresh();
      setSuccess('Deleted');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AdminPageShell title="Gallery">
      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      <div className="admin-panel">
        <button type="button" className="admin-btn admin-btn-primary" onClick={openAdd}>
          + Add image
        </button>
        <div className="admin-table-wrap admin-mt-1">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Preview</th>
                <th>Title</th>
                <th>Category</th>
                <th>Size</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((item) => (
                <tr key={item.id}>
                  <td>
                    <img
                      src={mediaUrl(item.image)}
                      alt=""
                      className="admin-table-thumb"
                    />
                  </td>
                  <td>{item.title}</td>
                  <td>{item.category}</td>
                  <td>{item.size || 'normal'}</td>
                  <td>
                    <div className="admin-actions">
                      <button
                        type="button"
                        className="admin-btn admin-btn-ghost admin-btn-sm"
                        onClick={() => openEdit(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger admin-btn-sm"
                        onClick={() => remove(item.id)}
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
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{modal === 'add' ? 'Add gallery image' : 'Edit gallery image'}</h3>
            <form className="admin-form" onSubmit={save}>
              <label>
                Title
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </label>
              <div className="admin-form-row">
                <label>
                  Category
                  <input
                    list="gallery-category-options"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g. Brand, Ingredients"
                    required
                  />
                  <datalist id="gallery-category-options">
                    {categoryOptions.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </label>
                <label>
                  Grid size
                  <select
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                  >
                    {SIZES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <ImageUploadField
                label="Image"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                required
              />

              <label>
                Caption
                <textarea
                  rows={2}
                  value={form.caption}
                  onChange={(e) => setForm({ ...form, caption: e.target.value })}
                />
              </label>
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
