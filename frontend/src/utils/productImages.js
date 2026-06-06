/** Normalise product images: supports `images[]` or legacy single `image`. */
export function getProductImages(product) {
  const list = [];
  if (product?.image) list.push(product.image);
  if (Array.isArray(product?.images)) {
    product.images.filter(Boolean).forEach((src) => {
      if (!list.includes(src)) list.push(src);
    });
  }
  return list;
}

export function getProductThumb(product) {
  const imgs = getProductImages(product);
  return imgs[0] || '';
}
