import { MongoClient } from 'mongodb';

let client = null;
let db = null;

export function getMongoUri() {
  return (
    process.env.MONGODB_URI?.trim() ||
    process.env.MONGO_URL?.trim() ||
    process.env.mongourl?.trim() ||
    ''
  );
}

export function isMongoEnabled() {
  return Boolean(getMongoUri());
}

export async function connectMongo() {
  const uri = getMongoUri();
  if (!uri) return null;

  const dbName = process.env.MONGODB_DB?.trim() || 'hkherb';
  client = new MongoClient(uri);
  await client.connect();
  db = client.db(dbName);
  console.log(`[mongo] Connected to database "${dbName}"`);
  return db;
}

export function getDb() {
  if (!db) throw new Error('MongoDB is not connected');
  return db;
}

export async function closeMongo() {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}
