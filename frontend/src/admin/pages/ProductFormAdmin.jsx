import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api/client';
import { getCategoryNames } from '../../data/categoryHelpers';
import { useSiteData } from '../../context/SiteDataContext';
import ImageUploadField from '../components/ImageUploadField';
import MultiImageUploadField from '../components/MultiImageUploadField';
import { mediaUrl } from '../../utils/mediaUrl';
import { slugifyProductName } from '../../utils/productSlug';
import AdminPageShell from './AdminPageShell';

const emptyProduct = {
  name: '',
  slug: '',
  category: '',
  price: '',
  description: '',
  ingredients: '',
  usage: '',
  badge: '',
  image: '',
  images: [],
};

function buildImages(main, gallery) {
  const list = [...(gallery || [])];
  if (main && !list.includes(main)) list.unshift(main);
  return list.length ? list : main ? [main] : [];
}

export default function ProductFormAdmin() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isNew = location.pathname.endsWith('/new') || id === 'new';
  const { products, categories, refresh, loading } = useSiteData();
  const categoryOptions = getCategoryNames(categories);

  const [form, setForm] = useState(emptyProduct);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [ready, setReady] = useState(isNew);
  const slugManual = useRef(false);

  useEffect(() => {
    setError('');
    if (isNew) {
      slugManual.current = false;
      setForm({
        ...emptyProduct,
        category: categoryOptions[0] || '',
      });
      setReady(true);
      return;
    }

    if (!id) return;

    let cancelled = false;

    async function loadProduct() {
      let product = products.find((p) => String(p.id) === String(id));
      if (!product) {
        try {
          product = await api.getProduct(id);
        } catch {
          product = null;
        }
      }
      if (cancelled) return;
      if (!product) {
        if (!loading) {
          setError('Product not found');
          setReady(true);
        }
        return;
      }
      const imgs = Array.isArray(product.images) && product.images.length
        ? product.images
        : product.image
          ? [product.image]
          : [];
      slugManual.current = true;
      setForm({
        name: product.name,
        slug: product.slug || slugifyProductName(product.name),
        category: product.category,
        price: product.price,
        description: product.description || '',
        ingredients: product.ingredients || '',
        usage: product.usage || '',
        badge: product.badge || '',
        image: product.image || imgs[0] || '',
        images: imgs,
      });
      setReady(true);
    }

    setReady(false);
    loadProduct();
    return () => {
      cancelled = true;
    };
  }, [id, isNew, products, loading, categoryOptions]);

  async function save(e) {
    e.preventDefault();
    if (!form.category) {
      setError('Add at least one category in Categories before creating a product.');
      return;
    }
    setSaving(true);
    setError('');
    const images = buildImages(form.image, form.images);
    const body = {
      name: form.name,
      slug: form.slug.trim() || slugifyProductName(form.name),
      category: form.category,
      price: Number(form.price),
      description: form.description,
      ingredients: form.ingredients,
      usage: form.usage,
      badge: form.badge || null,
      skinType: null,
      image: images[0] || '',
      images,
    };
    try {
      if (isNew) {
        await api.adminCreateProduct(body);
        await refresh();
        navigate('/admin/products', { state: { success: 'Product added' } });
      } else {
        await api.adminUpdateProduct(id, body);
        await refresh();
        navigate('/admin/products', { state: { success: 'Product updated' } });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <AdminPageShell title={isNew ? 'Add product' : 'Edit product'}>
        <p className="admin-muted">Loading…</p>
      </AdminPageShell>
    );
  }

  if (!isNew && error === 'Product not found') {
    return (
      <AdminPageShell title="Edit product">
        <div className="admin-alert admin-alert-error">Product not found.</div>
        <Link to="/admin/products" className="admin-btn admin-btn-ghost">
          ← Back to products
        </Link>
      </AdminPageShell>
    );
  }

  return (
    <AdminPageShell title={isNew ? 'Add product' : 'Edit product'}>
      <p style={{ marginTop: 0, marginBottom: '1rem' }}>
        <Link to="/admin/products" className="admin-back-link">
          ← Back to products
        </Link>
      </p>

      {error && error !== 'Product not found' && (
        <div className="admin-alert admin-alert-error">{error}</div>
      )}

      <div className="admin-panel admin-form-page">
        <form className="admin-form-layout" onSubmit={save}>
          <div className="admin-form-main admin-form">
            <h2 className="admin-form-section-title">Product details</h2>
            <label>
              Name
              <input
                value={form.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name,
                    slug: slugManual.current ? prev.slug : slugifyProductName(name),
                  }));
                }}
                required
              />
            </label>
            <label>
              URL slug
              <input
                value={form.slug}
                onChange={(e) => {
                  slugManual.current = true;
                  setForm({
                    ...form,
                    slug: slugifyProductName(e.target.value),
                  });
                }}
                placeholder="herbal-hair-oil"
                required
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                title="Lowercase letters, numbers and hyphens only"
              />
              <span className="admin-field-hint">
                Public link: /products/{form.slug || 'your-slug'}
              </span>
            </label>
            {categoryOptions.length === 0 && (
              <div className="admin-alert admin-alert-error">
                No categories yet.{' '}
                <Link to="/admin/categories">Add categories</Link> before saving a product.
              </div>
            )}
            <div className="admin-form-row">
              <label>
                Category
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                  disabled={categoryOptions.length === 0}
                >
                  {categoryOptions.length === 0 && <option value="">— No categories —</option>}
                  {categoryOptions.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  {!categoryOptions.includes(form.category) && form.category && (
                    <option value={form.category}>{form.category}</option>
                  )}
                </select>
              </label>
              <label>
                Price (Rs.)
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </label>
            </div>
            <label>
              Badge (optional)
              <input
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                placeholder="e.g. Bestseller, New"
              />
            </label>
            <h2 className="admin-form-section-title">Product page content</h2>
            <p className="admin-panel-desc">
              Shown below product photos on the website detail page.
            </p>
            <label>
              Description
              <textarea
                rows={5}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="What this product is and its main benefits…"
                required
              />
            </label>
            <label>
              Ingredients
              <textarea
                rows={5}
                value={form.ingredients}
                onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                placeholder="One ingredient per line, e.g. Amla, Bhringraj, Coconut oil…"
              />
              <span className="admin-field-hint">Optional — one item per line</span>
            </label>
            <label>
              Usage / how to use
              <textarea
                rows={5}
                value={form.usage}
                onChange={(e) => setForm({ ...form, usage: e.target.value })}
                placeholder="How to apply or use this product…"
              />
              <span className="admin-field-hint">Optional — directions for customers</span>
            </label>
          </div>

          <aside className="admin-form-aside">
            <h2 className="admin-form-section-title">Photos</h2>
            <div className="admin-form-preview">
              {form.image ? (
                <img src={mediaUrl(form.image)} alt="Main preview" />
              ) : (
                <div className="admin-form-preview-empty">Main image preview</div>
              )}
            </div>
            <ImageUploadField
              label="Main product image"
              value={form.image}
              onChange={(url) => setForm({ ...form, image: url })}
            />
            <MultiImageUploadField
              label="More product images (gallery)"
              value={form.images}
              onChange={(images) => setForm({ ...form, images })}
            />
          </aside>

          <div className="admin-form-footer">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isNew ? 'Add product' : 'Save changes'}
            </button>
            <Link to="/admin/products" className="admin-btn admin-btn-ghost">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </AdminPageShell>
  );
}
