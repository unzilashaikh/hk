export function slugifyProduct(text) {
  return (
    String(text)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'product'
  );
}

export function findProduct(products, slugOrId) {
  const key = String(slugOrId || '').trim();
  if (!key) return null;
  return (
    products.find((p) => p.slug === key) ||
    products.find((p) => String(p.id) === key) ||
    null
  );
}

export function ensureUniqueSlug(slug, products, excludeId) {
  let candidate = slugifyProduct(slug);
  let n = 2;
  while (
    products.some(
      (p) => p.slug === candidate && String(p.id) !== String(excludeId),
    )
  ) {
    candidate = `${slugifyProduct(slug)}-${n++}`;
  }
  return candidate;
}
