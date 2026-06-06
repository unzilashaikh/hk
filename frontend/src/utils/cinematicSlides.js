import { buildCinematicSlides } from './siteCatalog';
import { mediaUrl } from './mediaUrl';
import { productPath } from './productSlug';

function findProductById(products, productId) {
  if (!productId) return null;
  return products.find((p) => String(p.id) === String(productId)) || null;
}

/** Resolve admin cinematic slides for the home section */
export function resolveCinematicSlides(cinematic, products, categories) {
  const adminSlides = cinematic?.slides?.filter((s) => s.image) || [];

  if (adminSlides.length) {
    return adminSlides.map((slide) => {
      const product = findProductById(products, slide.productId);
      const href =
        slide.href ||
        (product ? productPath(product) : '/products');

      return {
        id: slide.id,
        name: slide.name || product?.name || 'Product',
        description: slide.description || product?.description || '',
        image: mediaUrl(slide.image),
        video: slide.video ? mediaUrl(slide.video) : '',
        href,
      };
    });
  }

  return buildCinematicSlides(categories, products).map((s) => ({
    ...s,
    video: '',
  }));
}
