import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';
import uploadRoutes from './routes/upload.js';
import { UPLOADS_DIR } from './lib/upload.js';
import { initAdmins } from './lib/admins.js';
import { initStore, getStore, getStoreMode, getCollectionStats } from './lib/store.js';
import { isMailConfigured } from './lib/mail.js';
import { logStartupChecks } from './lib/startup.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use('/uploads', express.static(UPLOADS_DIR));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (_req, res) => {
  try {
    const db = await getStore();
    const collections = await getCollectionStats();
    res.json({
      ok: true,
      store: getStoreMode(),
      mongoConfigured: Boolean(process.env.MONGODB_URI || process.env.MONGO_URL || process.env.mongourl),
      products: db.products?.length ?? 0,
      orders: db.orders?.length ?? 0,
      collections,
      mailConfigured: isMailConfigured(),
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.use('/api', publicRoutes);
app.use('/api/admin', uploadRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, _req, res, _next) => {
  console.error('[api]', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  const store = await initStore();
  await initAdmins();
  const server = app.listen(PORT, () => {
    console.log(`HK Herbals API running on http://localhost:${PORT}`);
    console.log(`[store] Mode: ${store.mode}`);
    logStartupChecks();
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[startup] Port ${PORT} is already in use.`);
      console.error('[startup] Stop the old backend terminal (Ctrl+C) or run: taskkill /PID <pid> /F');
      process.exit(1);
    }
    throw err;
  });
}

start().catch((err) => {
  console.error('[startup] Failed to start server:', err.message);
  process.exit(1);
});
