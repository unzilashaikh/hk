/** Resolve stored image paths (/uploads/…) or full URLs for display */
export function mediaUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  if (path.startsWith('/')) return path;
  return `/${path}`;
}
