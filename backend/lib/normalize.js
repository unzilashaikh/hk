import { normalizeCinematic } from './cinematic.js';

function slugify(name) {
  return String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'category';
}

export function normalizeCategory(cat, index = 0) {
  if (typeof cat === 'string') {
    const name = cat.trim();
    return {
      id: slugify(name) || `category-${index}`,
      name,
      image: '',
      images: [],
    };
  }
  const name = (cat.name || '').trim();
  const images = Array.isArray(cat.images) && cat.images.length
    ? cat.images.filter(Boolean)
    : cat.image
      ? [cat.image]
      : [];
  return {
    id: cat.id || slugify(name) || `category-${index}`,
    name,
    image: images[0] || cat.image || '',
    images,
  };
}

export function getCategoryNames(categories) {
  return (categories || []).map((c) => (typeof c === 'string' ? c : c.name)).filter(Boolean);
}

import { ensureUniqueSlug, slugifyProduct } from './products.js';

export function normalizeProduct(product, allProducts = [], index = 0) {
  const images = Array.isArray(product.images) && product.images.length
    ? product.images.filter(Boolean)
    : product.image
      ? [product.image]
      : [];
  const baseSlug =
    (product.slug && String(product.slug).trim()) ||
    slugifyProduct(product.name) ||
    slugifyProduct(product.id) ||
    `product-${index}`;
  const slug = ensureUniqueSlug(baseSlug, allProducts, product.id);

  return {
    ...product,
    slug,
    images,
    image: images[0] || product.image || '',
    description: String(product.description || '').trim(),
    ingredients: String(product.ingredients || '').trim(),
    usage: String(product.usage || '').trim(),
  };
}

export function normalizeStore(db) {
  if (!Array.isArray(db.categories)) db.categories = [];
  db.categories = db.categories.map((c, i) => normalizeCategory(c, i));
  db.products = (db.products || []).reduce((acc, p, i) => {
    acc.push(normalizeProduct(p, acc, i));
    return acc;
  }, []);
  if (!db.settings || typeof db.settings !== 'object') db.settings = {};
  if (!Array.isArray(db.gallery)) db.gallery = [];
  if (!Array.isArray(db.messages)) db.messages = [];
  if (!Array.isArray(db.orders)) db.orders = [];
  db.cinematic = normalizeCinematic(db.cinematic, db.products);
  return db;
}
