import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { EMPTY_CINEMATIC, useSiteData } from '../../context/SiteDataContext';
import { mediaUrl } from '../../utils/mediaUrl';
import ImageUploadField from '../components/ImageUploadField';
import AdminPageShell from './AdminPageShell';

const emptySlide = {
  image: '',
  video: '',
  name: '',
  description: '',
  productId: '',
  href: '',
};

export default function CinematicAdmin() {
  const { products, cinematic, refresh } = useSiteData();
  const [form, setForm] = useState(EMPTY_CINEMATIC);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (cinematic) setForm({ ...EMPTY_CINEMATIC, ...cinematic });
  }, [cinematic]);

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function updateSlide(index, patch) {
    setForm((f) => {
      const slides = [...(f.slides || [])];
      slides[index] = { ...slides[index], ...patch };
      return { ...f, slides };
    });
  }

  function addSlide() {
    setForm((f) => ({
      ...f,
      slides: [...(f.slides || []), { ...emptySlide, id: `cin-${Date.now()}` }],
    }));
  }

  function removeSlide(index) {
    setForm((f) => ({
      ...f,
      slides: (f.slides || []).filter((_, i) => i !== index),
    }));
  }

  function fillFromProducts() {
    const slides = products.slice(0, 8).map((p) => ({
      id: `cin-${p.id}`,
      image: p.image || p.images?.[0] || '',
      video: '',
      name: p.name,
      description: p.description,
      productId: p.id,
      href: '',
    }));
    setForm((f) => ({ ...f, slides }));
  }

  async function save(e) {
    e.preventDefault();
    const slides = (form.slides || []).filter((s) => s.image);
    if (!slides.length) {
      setError('Add at least one slide with an uploaded image');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await api.adminUpdateCinematic({ ...form, slides });
      await refresh();
      setSuccess('Home cinematic section saved — check the website home page');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminPageShell title="Home cinematic section">
      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      <div className="admin-panel">
        <p className="admin-panel-desc">
          Manage the home page cinematic section — background
          images, thumbnails, titles, and optional video URLs. Upload your own product photos
          (not stock images).
        </p>

        <form className="admin-form admin-form-wide" onSubmit={save}>
          <fieldset className="admin-fieldset">
            <legend>Section text</legend>
            <label>
              Eyebrow
              <input
                value={form.eyebrow}
                onChange={(e) => updateField('eyebrow', e.target.value)}
              />
            </label>
            <label>
              Heading
              <input value={form.title} onChange={(e) => updateField('title', e.target.value)} />
            </label>
            <label>
              Description
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
              />
            </label>
            <label>
              Bullet points (one per line)
              <textarea
                rows={4}
                value={(form.points || []).join('\n')}
                onChange={(e) =>
                  updateField(
                    'points',
                    e.target.value.split('\n').map((l) => l.trim()).filter(Boolean),
                  )
                }
              />
            </label>
            <label>
              Button text
              <input
                value={form.buttonText}
                onChange={(e) => updateField('buttonText', e.target.value)}
              />
            </label>
            <label>
              Fallback background video URL (optional)
              <input
                type="url"
                value={form.fallbackVideo || ''}
                onChange={(e) => updateField('fallbackVideo', e.target.value)}
                placeholder="https://… .mp4"
              />
            </label>
          </fieldset>

          <fieldset className="admin-fieldset">
            <legend>Slides (images &amp; product cards)</legend>
            <div className="admin-actions admin-actions-bar">
              <button type="button" className="admin-btn admin-btn-ghost" onClick={addSlide}>
                + Add slide
              </button>
              <button type="button" className="admin-btn admin-btn-ghost" onClick={fillFromProducts}>
                Fill from products
              </button>
            </div>

            {(form.slides || []).map((slide, index) => (
              <div key={slide.id || index} className="admin-cinematic-slide-card">
                <div className="admin-cinematic-slide-head">
                  <strong>Slide {index + 1}</strong>
                  <button
                    type="button"
                    className="admin-btn admin-btn-danger admin-btn-sm"
                    onClick={() => removeSlide(index)}
                  >
                    Remove
                  </button>
                </div>
                <div className="admin-form-grid-2">
                  <ImageUploadField
                    label="Slide image (background + thumbnail)"
                    value={slide.image}
                    onChange={(url) => updateSlide(index, { image: url })}
                    required
                  />
                  <div className="admin-cinematic-slide-fields">
                    <label>
                      Title
                      <input
                        value={slide.name}
                        onChange={(e) => updateSlide(index, { name: e.target.value })}
                      />
                    </label>
                    <label>
                      Description
                      <textarea
                        rows={2}
                        value={slide.description}
                        onChange={(e) => updateSlide(index, { description: e.target.value })}
                      />
                    </label>
                    <label>
                      Link to product (optional)
                      <select
                        value={slide.productId || ''}
                        onChange={(e) => updateSlide(index, { productId: e.target.value })}
                      >
                        <option value="">— None —</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Custom link (overrides product)
                      <input
                        value={slide.href || ''}
                        onChange={(e) => updateSlide(index, { href: e.target.value })}
                        placeholder="/products/…"
                      />
                    </label>
                    <label>
                      Background video URL for this slide (optional)
                      <input
                        type="url"
                        value={slide.video || ''}
                        onChange={(e) => updateSlide(index, { video: e.target.value })}
                        placeholder="https://… .mp4"
                      />
                    </label>
                  </div>
                </div>
                {slide.image && (
                  <img
                    src={mediaUrl(slide.image)}
                    alt=""
                    className="admin-cinematic-slide-preview"
                  />
                )}
              </div>
            ))}
          </fieldset>

          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save section'}
          </button>
        </form>
      </div>
    </AdminPageShell>
  );
}
