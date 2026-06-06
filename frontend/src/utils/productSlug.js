export function slugifyProductName(name) {
  return (
    String(name)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'product'
  );
}

export function getProductSlug(product) {
  if (!product) return '';
  return product.slug || product.id;
}

export function findProductBySlug(products, slugOrId) {
  const key = String(slugOrId || '').trim();
  if (!key) return null;
  return (
    products.find((p) => p.slug === key) ||
    products.find((p) => String(p.id) === key) ||
    null
  );
}

export function productPath(product) {
  return `/products/${getProductSlug(product)}`;
}
