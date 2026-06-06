import { isSoapCategory } from '../data/categories';
import { getCategoryName, getCategoryNames } from '../data/categoryHelpers';
import { mediaUrl } from './mediaUrl';
import { getProductSlug, productPath } from './productSlug';

const SHOWCASE_ACCENTS = ['#2d6a4f', '#40916c', '#1b4332', '#52b788'];

/** One showcase card per admin category, backed by real products from API */
export function buildCategoryShowcase(categories, products) {
  const names = getCategoryNames(categories);
  if (!names.length && products.length) {
    return products.slice(0, 3).map((p, i) => mapProductToShowcase(p, i));
  }

  return names
    .map((name, index) => {
      const cat = (categories || []).find((c) => getCategoryName(c) === name);
      const inCategory = products.filter((p) => p.category === name);
      const hero = inCategory[0];
      if (!hero) return null;

      const item = mapProductToShowcase(hero, index, cat);
      if (isSoapCategory(name) && inCategory.length > 1) {
        item.skinTypes = inCategory.map((p) => p.skinType).filter(Boolean);
      }
      return item;
    })
    .filter(Boolean);
}

function mapProductToShowcase(product, index, category) {
  return {
    id: product.id,
    slug: getProductSlug(product),
    name: product.name,
    category: product.category,
    tagline: product.skinType || product.category,
    description: product.description,
    benefits: product.badge ? [product.badge] : [],
    ingredients: [],
    skinTypes: product.skinType ? [product.skinType] : [],
    price: product.price,
    badge: product.badge,
    accent: SHOWCASE_ACCENTS[index % SHOWCASE_ACCENTS.length],
    image: mediaUrl(product.image || category?.image),
    href: productPath(product),
  };
}

/** Cinematic slider items from live products (or categories) */
export function buildCinematicSlides(categories, products) {
  if (products.length) {
    return products.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      description: p.description,
      image: mediaUrl(p.image),
      href: productPath(p),
    }));
  }
  return buildCategoryShowcase(categories, products)
    .filter((s) => s.image)
    .map((s) => ({
      id: s.id,
      name: s.name,
      category: s.category,
      description: s.description,
      image: s.image,
      href: s.href,
    }));
}
