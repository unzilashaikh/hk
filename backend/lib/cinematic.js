function normalizeSlide(slide, index) {
  return {
    id: slide.id || `cin-${Date.now()}-${index}`,
    image: slide.image || '',
    video: (slide.video || '').trim(),
    name: (slide.name || '').trim(),
    description: (slide.description || '').trim(),
    productId: slide.productId || '',
    href: (slide.href || '').trim(),
  };
}

function slidesFromProducts(products, limit = 8) {
  return (products || []).slice(0, limit).map((p, i) => ({
    id: `cin-${p.id}`,
    image: p.image || (p.images && p.images[0]) || '',
    video: '',
    name: p.name || '',
    description: p.description || '',
    productId: p.id,
    href: '',
  }));
}

export function normalizeCinematic(raw, products = []) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const slides = Array.isArray(src.slides) && src.slides.length
    ? src.slides.map(normalizeSlide)
    : slidesFromProducts(products);

  return {
    eyebrow: String(src.eyebrow || '').trim(),
    title: String(src.title || '').trim(),
    description: String(src.description || '').trim(),
    points: Array.isArray(src.points)
      ? src.points.map((p) => String(p).trim()).filter(Boolean)
      : [],
    buttonText: String(src.buttonText || '').trim(),
    fallbackVideo: String(src.fallbackVideo || '').trim(),
    slides,
  };
}
