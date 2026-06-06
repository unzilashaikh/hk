import { Router } from 'express';
import {
  ORDER_STATUSES,
  buildOrderFromRequest,
  normalizeOrder,
} from '../lib/orders.js';
import { normalizeCinematic } from '../lib/cinematic.js';
import { normalizeCategory, normalizeProduct } from '../lib/normalize.js';
import { findProduct, slugifyProduct } from '../lib/products.js';
import {
  canRegisterOpen,
  canRegisterWithKey,
  countAdmins,
  createAdmin,
  findAdminByUsername,
  verifyAdminPassword,
} from '../lib/admins.js';
import { getStore, updateStore } from '../lib/store.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

router.get('/setup-status', async (_req, res) => {
  try {
    const total = await countAdmins();
    res.json({
      hasAdmins: total > 0,
      canRegister: canRegisterOpen(total),
      needsSetupKey: total > 0,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { username, password, name, email, setupKey } = req.body || {};
    const total = await countAdmins();

    if (!canRegisterOpen(total) && !canRegisterWithKey(setupKey)) {
      return res.status(403).json({
        error:
          total === 0
            ? 'Registration is not available'
            : 'Admin already exists. Use setup key to create another account.',
      });
    }

    const admin = await createAdmin({ username, password, name, email });
    const token = signToken({ role: 'admin', user: admin.username, adminId: admin.id });
    res.status(201).json({ token, user: admin });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    const total = await countAdmins();

    if (total === 0) {
      return res.status(503).json({
        error: 'No admin account yet. Please create one on the register page.',
      });
    }

    const admin = await verifyAdminPassword(username, password);
    if (!admin) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const token = signToken({
      role: 'admin',
      user: admin.username,
      adminId: admin.id,
    });
    res.json({
      token,
      user: {
        id: admin.id,
        username: admin.username,
        name: admin.name || '',
        email: admin.email || '',
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const admin = await findAdminByUsername(req.admin.user);
    if (!admin) {
      return res.json({ user: req.admin.user });
    }
    res.json({
      user: {
        id: admin.id,
        username: admin.username,
        name: admin.name || '',
        email: admin.email || '',
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/stats', requireAuth, async (_req, res) => {
  const db = await getStore();
  const orders = (db.orders || []).map(normalizeOrder);
  const messages = db.messages || [];
  const orderByStatus = ORDER_STATUSES.reduce((acc, status) => {
    acc[status] = orders.filter((o) => o.status === status).length;
    return acc;
  }, {});

  res.json({
    products: db.products.length,
    gallery: db.gallery.length,
    messages: messages.length,
    unread: messages.filter((m) => !m.read).length,
    orders: orders.length,
    ordersPending: orderByStatus.pending || 0,
    orderByStatus,
    recentOrders: orders.slice(0, 6),
    recentMessages: messages.slice(0, 6),
  });
});

router.put('/settings', requireAuth, async (req, res) => {
  const db = await updateStore((store) => {
    store.settings = { ...store.settings, ...req.body };
  });
  res.json(db.settings);
});

router.get('/cinematic', requireAuth, async (_req, res) => {
  const db = await getStore();
  res.json(db.cinematic);
});

router.put('/cinematic', requireAuth, async (req, res) => {
  const db = await updateStore((store) => {
    store.cinematic = normalizeCinematic(req.body, store.products);
  });
  res.json(db.cinematic);
});

router.post('/products', requireAuth, async (req, res) => {
  const images = Array.isArray(req.body.images)
    ? req.body.images.filter(Boolean)
    : req.body.image
      ? [req.body.image]
      : [];

  let normalized = null;

  await updateStore((db) => {
    const product = {
      id: req.body.id || `prod-${Date.now()}`,
      slug: req.body.slug || slugifyProduct(req.body.name),
      name: req.body.name || '',
      category: req.body.category || '',
      skinType: req.body.skinType || null,
      price: Number(req.body.price) || 0,
      description: req.body.description || '',
      ingredients: req.body.ingredients || '',
      usage: req.body.usage || '',
      badge: req.body.badge || null,
      images,
      image: images[0] || '',
    };
    normalized = normalizeProduct(product, db.products);
    db.products.push(normalized);
  });

  res.status(201).json(normalized);
});

router.put('/products/:id', requireAuth, async (req, res) => {
  let updated = null;

  await updateStore((db) => {
    const idx = db.products.findIndex((p) => String(p.id) === String(req.params.id));
    if (idx === -1) return;
    const merged = {
      ...db.products[idx],
      ...req.body,
      id: db.products[idx].id,
      slug: req.body.slug ?? db.products[idx].slug,
    };
    const others = db.products.filter((_, i) => i !== idx);
    db.products[idx] = normalizeProduct(merged, others);
    updated = db.products[idx];
  });

  if (!updated) return res.status(404).json({ error: 'Product not found' });
  res.json(updated);
});

router.delete('/products/:id', requireAuth, async (req, res) => {
  let found = false;

  await updateStore((db) => {
    const before = db.products.length;
    db.products = db.products.filter((p) => String(p.id) !== String(req.params.id));
    found = db.products.length < before;
  });

  if (!found) return res.status(404).json({ error: 'Product not found' });
  res.json({ ok: true });
});

router.post('/gallery', requireAuth, async (req, res) => {
  const item = {
    id: req.body.id || `gal-${Date.now()}`,
    title: req.body.title || '',
    category: req.body.category || '',
    image: req.body.image || '',
    size: req.body.size || 'normal',
    caption: req.body.caption || '',
  };

  await updateStore((db) => {
    db.gallery.push(item);
  });

  res.status(201).json(item);
});

router.put('/gallery/:id', requireAuth, async (req, res) => {
  let updated = null;

  await updateStore((db) => {
    const idx = db.gallery.findIndex((g) => String(g.id) === String(req.params.id));
    if (idx === -1) return;
    db.gallery[idx] = { ...db.gallery[idx], ...req.body, id: db.gallery[idx].id };
    updated = db.gallery[idx];
  });

  if (!updated) return res.status(404).json({ error: 'Gallery item not found' });
  res.json(updated);
});

router.delete('/gallery/:id', requireAuth, async (req, res) => {
  let found = false;

  await updateStore((db) => {
    const before = db.gallery.length;
    db.gallery = db.gallery.filter((g) => String(g.id) !== String(req.params.id));
    found = db.gallery.length < before;
  });

  if (!found) return res.status(404).json({ error: 'Gallery item not found' });
  res.json({ ok: true });
});

router.get('/messages', requireAuth, async (_req, res) => {
  const db = await getStore();
  res.json(db.messages || []);
});

router.patch('/messages/:id/read', requireAuth, async (req, res) => {
  let updated = null;

  await updateStore((db) => {
    if (!Array.isArray(db.messages)) db.messages = [];
    const msg = db.messages.find((m) => m.id === req.params.id);
    if (msg) {
      msg.read = true;
      updated = msg;
    }
  });

  if (!updated) return res.status(404).json({ error: 'Message not found' });
  res.json(updated);
});

router.get('/categories', requireAuth, async (_req, res) => {
  const db = await getStore();
  res.json(db.categories);
});

router.put('/categories', requireAuth, async (req, res) => {
  const list = req.body.categories;
  if (!Array.isArray(list) || list.length === 0) {
    return res.status(400).json({ error: 'categories array is required' });
  }
  const db = await updateStore((store) => {
    store.categories = list.map((c, i) => {
      if (typeof c === 'string') return normalizeCategory(c.trim(), i);
      return normalizeCategory(c, i);
    });
  });
  res.json(db.categories);
});

router.get('/orders', requireAuth, async (_req, res) => {
  const db = await getStore();
  res.json((db.orders || []).map(normalizeOrder));
});

router.post('/orders', requireAuth, async (req, res) => {
  try {
    const db = await getStore();
    const order = buildOrderFromRequest(
      { ...req.body, source: 'admin' },
      db.products,
      db.orders || [],
    );
    await updateStore((store) => {
      if (!Array.isArray(store.orders)) store.orders = [];
      store.orders.unshift(order);
    });
    res.status(201).json(normalizeOrder(order));
  } catch (err) {
    res.status(400).json({ error: err.message || 'Invalid order' });
  }
});

router.get('/orders/:id', requireAuth, async (req, res) => {
  const db = await getStore();
  const order = (db.orders || []).find(
    (o) => String(o.id) === String(req.params.id) || o.orderNumber === req.params.id,
  );
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(normalizeOrder(order));
});

router.patch('/orders/:id', requireAuth, async (req, res) => {
  let updated = null;
  const { status, adminNotes } = req.body || {};

  await updateStore((db) => {
    const idx = (db.orders || []).findIndex(
      (o) => String(o.id) === String(req.params.id) || o.orderNumber === req.params.id,
    );
    if (idx === -1) return;
    const order = db.orders[idx];
    if (status && ORDER_STATUSES.includes(status)) {
      order.status = status;
    }
    if (adminNotes !== undefined) order.adminNotes = String(adminNotes);
    order.updatedAt = new Date().toISOString();
    db.orders[idx] = normalizeOrder(order);
    updated = db.orders[idx];
  });

  if (!updated) return res.status(404).json({ error: 'Order not found' });
  res.json(updated);
});

router.delete('/orders/:id', requireAuth, async (req, res) => {
  let found = false;
  await updateStore((db) => {
    const before = (db.orders || []).length;
    db.orders = (db.orders || []).filter(
      (o) => String(o.id) !== String(req.params.id) && o.orderNumber !== req.params.id,
    );
    found = db.orders.length < before;
  });
  if (!found) return res.status(404).json({ error: 'Order not found' });
  res.json({ ok: true });
});

router.delete('/messages/:id', requireAuth, async (req, res) => {
  let found = false;

  await updateStore((db) => {
    const before = db.messages.length;
    db.messages = db.messages.filter((m) => m.id !== req.params.id);
    found = db.messages.length < before;
  });

  if (!found) return res.status(404).json({ error: 'Message not found' });
  res.json({ ok: true });
});

export default router;
