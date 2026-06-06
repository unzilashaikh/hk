import { connectMongo, getDb, isMongoEnabled } from './mongo.js';
import { normalizeStore } from './normalize.js';

const LEGACY_STORE_COLLECTION = 'store';
const LEGACY_STORE_DOC_ID = 'main';
const SINGLE_DOC_ID = 'main';

const COL = {
  settings: 'settings',
  categories: 'categories',
  products: 'products',
  gallery: 'gallery',
  messages: 'messages',
  orders: 'orders',
  cinematic: 'cinematic',
};

let mongoReady = false;
let cache = null;

function cloneStore(data) {
  return structuredClone(data);
}

function docId(item, fallbackPrefix = 'doc') {
  return String(item?.id || `${fallbackPrefix}-${Date.now()}`);
}

function toEntityDoc(item, fallbackPrefix = 'doc') {
  const id = docId(item, fallbackPrefix);
  return { _id: id, ...item, id };
}

function fromEntityDoc(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return { ...rest, id: rest.id || String(_id) };
}

function fromSingleDoc(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return rest;
}

function emptyStore() {
  return normalizeStore({
    settings: {},
    categories: [],
    products: [],
    gallery: [],
    messages: [],
    orders: [],
    cinematic: {},
  });
}

async function saveCollections(data) {
  const db = getDb();
  const normalized = normalizeStore(cloneStore(data));

  await db.collection(COL.settings).replaceOne(
    { _id: SINGLE_DOC_ID },
    { _id: SINGLE_DOC_ID, ...normalized.settings },
    { upsert: true },
  );

  await db.collection(COL.cinematic).replaceOne(
    { _id: SINGLE_DOC_ID },
    { _id: SINGLE_DOC_ID, ...normalized.cinematic },
    { upsert: true },
  );

  const listCollections = [
    [COL.categories, normalized.categories, 'category'],
    [COL.products, normalized.products, 'product'],
    [COL.gallery, normalized.gallery, 'gal'],
    [COL.messages, normalized.messages, 'msg'],
    [COL.orders, normalized.orders, 'order'],
  ];

  for (const [name, items, prefix] of listCollections) {
    await db.collection(name).deleteMany({});
    if (items.length) {
      await db.collection(name).insertMany(items.map((item) => toEntityDoc(item, prefix)));
    }
  }
}

async function loadCollections() {
  const db = getDb();
  const [settingsDoc, cinematicDoc, categories, products, gallery, messages, orders] =
    await Promise.all([
      db.collection(COL.settings).findOne({ _id: SINGLE_DOC_ID }),
      db.collection(COL.cinematic).findOne({ _id: SINGLE_DOC_ID }),
      db.collection(COL.categories).find().toArray(),
      db.collection(COL.products).find().toArray(),
      db.collection(COL.gallery).find().toArray(),
      db.collection(COL.messages).find().sort({ createdAt: -1 }).toArray(),
      db.collection(COL.orders).find().sort({ createdAt: -1 }).toArray(),
    ]);

  return normalizeStore({
    settings: fromSingleDoc(settingsDoc) || {},
    cinematic: fromSingleDoc(cinematicDoc) || {},
    categories: categories.map(fromEntityDoc).filter(Boolean),
    products: products.map(fromEntityDoc).filter(Boolean),
    gallery: gallery.map(fromEntityDoc).filter(Boolean),
    messages: messages.map(fromEntityDoc).filter(Boolean),
    orders: orders.map(fromEntityDoc).filter(Boolean),
  });
}

async function migrateLegacyStoreDocument() {
  const db = getDb();
  const legacy = await db.collection(LEGACY_STORE_COLLECTION).findOne({ _id: LEGACY_STORE_DOC_ID });
  if (!legacy) return false;

  const { _id, ...payload } = legacy;
  const normalized = normalizeStore(payload);
  await saveCollections(normalized);
  await db.collection(LEGACY_STORE_COLLECTION).deleteOne({ _id: LEGACY_STORE_DOC_ID });
  console.log('[store] Migrated legacy "store" document into separate collections');
  return true;
}

async function loadFromMongo() {
  await migrateLegacyStoreDocument();
  return loadCollections();
}

export async function initStore() {
  if (!isMongoEnabled()) {
    throw new Error('MONGODB_URI is required in backend/.env — local store.json is not used.');
  }

  await connectMongo();
  cache = await loadFromMongo();
  mongoReady = true;
  console.log(
    `[store] MongoDB only — products: ${cache.products?.length ?? 0}, categories: ${cache.categories?.length ?? 0}, orders: ${cache.orders?.length ?? 0}, messages: ${cache.messages?.length ?? 0}`,
  );
  return { mode: 'mongo' };
}

export function getStoreMode() {
  return mongoReady ? 'mongo' : 'unavailable';
}

export async function getStore() {
  if (!mongoReady) {
    return emptyStore();
  }
  cache = await loadCollections();
  return normalizeStore(cloneStore(cache));
}

export async function updateStore(mutator) {
  if (!mongoReady) {
    throw new Error('MongoDB is not connected — cannot save data.');
  }

  const data = await loadCollections();
  mutator(data);
  normalizeStore(data);
  cache = data;
  await saveCollections(data);
  return data;
}

export async function getCollectionStats() {
  if (!mongoReady) return null;
  const db = getDb();
  const entries = await Promise.all(
    Object.entries(COL).map(async ([key, name]) => [key, await db.collection(name).countDocuments()]),
  );
  return Object.fromEntries(entries);
}
