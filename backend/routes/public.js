import { Router } from 'express';
import { sendOrderEmails } from '../lib/mail.js';
import { buildOrderFromRequest, normalizeOrder } from '../lib/orders.js';
import { findProduct } from '../lib/products.js';
import { getStore, updateStore } from '../lib/store.js';

const router = Router();

router.get('/settings', async (_req, res) => {
  const db = await getStore();
  res.json(db.settings);
});

router.get('/products', async (_req, res) => {
  const db = await getStore();
  res.json(db.products);
});

router.get('/products/:slug', async (req, res) => {
  const db = await getStore();
  const product = findProduct(db.products, req.params.slug);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

router.get('/categories', async (_req, res) => {
  const db = await getStore();
  res.json(db.categories);
});

router.get('/gallery', async (_req, res) => {
  const db = await getStore();
  res.json(db.gallery);
});

router.get('/cinematic', async (_req, res) => {
  const db = await getStore();
  res.json(db.cinematic);
});

router.get('/recent-purchases', async (_req, res) => {
  const db = await getStore();
  const productById = new Map(db.products.map((p) => [String(p.id), p]));
  const entries = [];

  for (const order of (db.orders || []).filter((o) => o.status !== 'cancelled')) {
    if (entries.length >= 20) break;

    const firstName = order.customer?.name?.trim().split(/\s+/)[0] || 'Someone';
    const location = order.customer?.city?.trim() || 'Pakistan';

    for (const item of order.items || []) {
      if (entries.length >= 20) break;
      const product = productById.get(String(item.productId));

      entries.push({
        id: `${order.id}-${item.productId}`,
        name: firstName,
        location,
        productName: item.name || product?.name || 'Herbal product',
        productImage: product?.image || product?.images?.[0] || '',
        productSlug: product?.slug || '',
        purchasedAt: order.createdAt || new Date().toISOString(),
      });
    }
  }

  res.json(entries);
});

router.post('/orders', async (req, res) => {
  try {
    const db = await getStore();
    const order = buildOrderFromRequest(req.body, db.products, db.orders);
    await updateStore((store) => {
      if (!Array.isArray(store.orders)) store.orders = [];
      store.orders.unshift(order);
    });

    let emails = { shop: { sent: false }, customer: { sent: false } };
    try {
      emails = await sendOrderEmails(normalizeOrder(order), db.settings);
    } catch (err) {
      console.error('[mail] Order emails failed:', err.message);
    }

    res.status(201).json({
      ok: true,
      orderNumber: order.orderNumber,
      order: normalizeOrder(order),
      emails,
    });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Invalid order' });
  }
});

router.post('/contact', async (req, res) => {
  const { name, phone, email, message } = req.body || {};

  if (!name?.trim() || !phone?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const entry = {
    id: `msg-${Date.now()}`,
    name: name.trim(),
    phone: phone.trim(),
    email: email.trim(),
    message: message.trim(),
    createdAt: new Date().toISOString(),
    read: false,
  };

  await updateStore((db) => {
    if (!Array.isArray(db.messages)) db.messages = [];
    db.messages.unshift(entry);
  });

  res.status(201).json({ ok: true });
});

export default router;
