import 'dotenv/config';
import { closeMongo, connectMongo, getDb, isMongoEnabled } from '../lib/mongo.js';

const LIST_COLLECTIONS = ['products', 'categories', 'orders', 'gallery', 'messages'];

async function main() {
  if (!isMongoEnabled()) {
    console.error('Set MONGODB_URI in backend/.env first.');
    process.exit(1);
  }

  await connectMongo();
  const db = getDb();

  for (const name of LIST_COLLECTIONS) {
    const result = await db.collection(name).deleteMany({});
    console.log(`[reset] ${name}: removed ${result.deletedCount} document(s)`);
  }

  await db.collection('settings').replaceOne({ _id: 'main' }, { _id: 'main' }, { upsert: true });
  await db.collection('cinematic').replaceOne(
    { _id: 'main' },
    { _id: 'main', eyebrow: '', title: '', description: '', points: [], buttonText: '', fallbackVideo: '', slides: [] },
    { upsert: true },
  );

  const legacy = await db.collection('store').deleteMany({});
  if (legacy.deletedCount) {
    console.log(`[reset] store (legacy): removed ${legacy.deletedCount} document(s)`);
  }

  console.log('[reset] Done — admins collection untouched. Add categories/products in admin.');
  await closeMongo();
}

main().catch((err) => {
  console.error('[reset]', err.message);
  process.exit(1);
});
