export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export const PAYMENT_METHODS = ['cod'];

export const PAYMENT_STATUSES = ['cod'];

export function nextOrderNumber(orders = []) {
  const d = new Date();
  const ym = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`;
  const prefix = `HK-${ym}-`;
  const monthSeq = orders
    .map((o) => o.orderNumber)
    .filter((n) => typeof n === 'string' && n.startsWith(prefix))
    .map((n) => parseInt(n.slice(prefix.length), 10))
    .filter((n) => Number.isFinite(n));
  const seq = (monthSeq.length ? Math.max(...monthSeq) : 0) + 1;
  return `${prefix}${String(seq).padStart(4, '0')}`;
}

function lineTotal(price, quantity) {
  return Number(price) * Number(quantity);
}

export function normalizeOrderItem(item, product) {
  const qty = Math.max(1, Number(item.quantity) || 1);
  const price = product ? Number(product.price) : Number(item.price) || 0;
  return {
    productId: item.productId || product?.id || '',
    name: item.name || product?.name || 'Product',
    category: item.category || product?.category || '',
    skinType: item.skinType ?? product?.skinType ?? null,
    price,
    quantity: qty,
    lineTotal: lineTotal(price, qty),
  };
}

export function computeOrderTotals(items, shipping = 0) {
  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const ship = Number(shipping) || 0;
  return {
    subtotal,
    shipping: ship,
    total: subtotal + ship,
  };
}

export function normalizeOrder(order) {
  const items = (order.items || []).map((i) => ({
    ...i,
    lineTotal: i.lineTotal ?? lineTotal(i.price, i.quantity),
  }));
  const totals = computeOrderTotals(items, order.shipping);

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: ORDER_STATUSES.includes(order.status) ? order.status : 'pending',
    paymentMethod: 'cod',
    paymentStatus: 'cod',
    customer: {
      name: order.customer?.name || '',
      phone: order.customer?.phone || '',
      email: order.customer?.email || '',
      address: order.customer?.address || '',
      city: order.customer?.city || '',
    },
    items,
    subtotal: order.subtotal ?? totals.subtotal,
    shipping: order.shipping ?? totals.shipping,
    total: order.total ?? totals.total,
    notes: order.notes || '',
    adminNotes: order.adminNotes || '',
    source: order.source === 'admin' ? 'admin' : 'website',
    createdAt: order.createdAt || new Date().toISOString(),
    updatedAt: order.updatedAt || order.createdAt || new Date().toISOString(),
  };
}

export function buildOrderFromRequest(body, products, existingOrders) {
  const { customer, items: rawItems, notes, shipping, status, adminNotes, source } = body || {};
  if (!customer?.name?.trim() || !customer?.phone?.trim()) {
    throw new Error('Customer name and phone are required');
  }
  if (!customer?.email?.trim()) {
    throw new Error('Customer email is required');
  }
  if (!customer?.city?.trim()) {
    throw new Error('Delivery city is required');
  }
  if (!customer?.address?.trim()) {
    throw new Error('Delivery address is required');
  }
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('At least one order item is required');
  }

  const items = rawItems.map((raw) => {
    const product = products.find((p) => String(p.id) === String(raw.productId));
    if (!product) throw new Error(`Product not found: ${raw.productId}`);
    return normalizeOrderItem(raw, product);
  });

  const totals = computeOrderTotals(items, shipping);
  const now = new Date().toISOString();
  const orderStatus = ORDER_STATUSES.includes(status) ? status : 'pending';

  return normalizeOrder({
    id: `ord-${Date.now()}`,
    orderNumber: nextOrderNumber(existingOrders),
    status: orderStatus,
    paymentMethod: 'cod',
    paymentStatus: 'cod',
    customer: {
      name: customer.name.trim(),
      phone: customer.phone.trim(),
      email: (customer.email || '').trim(),
      address: (customer.address || '').trim(),
      city: (customer.city || '').trim(),
    },
    items,
    ...totals,
    notes: (notes || '').trim(),
    adminNotes: (adminNotes || '').trim(),
    source: source === 'admin' ? 'admin' : 'website',
    createdAt: now,
    updatedAt: now,
  });
}
