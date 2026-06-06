export function isSoapCategory(category) {
  return String(category || '').toLowerCase().includes('soap');
}
