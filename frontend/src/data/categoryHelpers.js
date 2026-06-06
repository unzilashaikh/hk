/** Category list from API may be strings (legacy) or { id, name, image, images } */
export function getCategoryName(cat) {
  return typeof cat === 'string' ? cat : cat?.name || '';
}

export function getCategoryNames(categories) {
  return (categories || []).map(getCategoryName).filter(Boolean);
}
