export const ORDER_STATUSES = [
  { id: 'pending', label: 'Pending', color: '#b45309', bg: '#fffbeb' },
  { id: 'confirmed', label: 'Confirmed', color: '#1d4ed8', bg: '#eff6ff' },
  { id: 'processing', label: 'Processing', color: '#7c3aed', bg: '#f5f3ff' },
  { id: 'shipped', label: 'Shipped', color: '#0f766e', bg: '#f0fdfa' },
  { id: 'delivered', label: 'Delivered', color: '#166534', bg: '#f0fdf4' },
  { id: 'cancelled', label: 'Cancelled', color: '#991b1b', bg: '#fef2f2' },
];

export function getStatusMeta(status) {
  return ORDER_STATUSES.find((s) => s.id === status) || ORDER_STATUSES[0];
}

export function formatOrderDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function formatMoney(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString('en-PK')}`;
}
