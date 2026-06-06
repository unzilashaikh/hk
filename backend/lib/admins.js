import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { getDb, isMongoEnabled } from './mongo.js';
import { getStoreMode } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ADMINS_FILE = path.join(__dirname, '..', 'data', 'admins.json');
const COLLECTION = 'admins';

function normalizeUsername(username) {
  return String(username || '').trim().toLowerCase();
}

function publicAdmin(admin) {
  return {
    id: admin.id,
    username: admin.username,
    name: admin.name || '',
    email: admin.email || '',
    role: admin.role || 'admin',
    createdAt: admin.createdAt,
  };
}

function readAdminsFile() {
  try {
    if (!fs.existsSync(ADMINS_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(ADMINS_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAdminsFile(admins) {
  fs.writeFileSync(ADMINS_FILE, JSON.stringify(admins, null, 2), 'utf8');
}

async function readAdminsMongo() {
  return getDb().collection(COLLECTION).find({}).sort({ createdAt: 1 }).toArray();
}

async function writeAdminMongo(admin) {
  await getDb().collection(COLLECTION).insertOne(admin);
}

function useMongoAdmins() {
  return isMongoEnabled() && getStoreMode() === 'mongo';
}

export async function countAdmins() {
  if (useMongoAdmins()) {
    return getDb().collection(COLLECTION).countDocuments();
  }
  return readAdminsFile().length;
}

export async function listAdmins() {
  if (useMongoAdmins()) {
    const rows = await readAdminsMongo();
    return rows.map(publicAdmin);
  }
  return readAdminsFile().map(publicAdmin);
}

export async function findAdminByUsername(username) {
  const key = normalizeUsername(username);
  if (!key) return null;

  if (useMongoAdmins()) {
    return getDb().collection(COLLECTION).findOne({ username: key });
  }
  return readAdminsFile().find((a) => a.username === key) || null;
}

export async function createAdmin({ username, password, name = '', email = '' }) {
  const user = normalizeUsername(username);
  const pass = String(password || '');

  if (!user || user.length < 3) {
    throw new Error('Username must be at least 3 characters');
  }
  if (!pass || pass.length < 6) {
    throw new Error('Password must be at least 6 characters');
  }

  const existing = await findAdminByUsername(user);
  if (existing) throw new Error('Username already exists');

  const admin = {
    id: `adm-${Date.now()}`,
    username: user,
    name: String(name || '').trim(),
    email: String(email || '').trim(),
    passwordHash: await bcrypt.hash(pass, 10),
    role: 'admin',
    createdAt: new Date().toISOString(),
  };

  if (useMongoAdmins()) {
    await writeAdminMongo(admin);
  } else {
    const admins = readAdminsFile();
    admins.push(admin);
    writeAdminsFile(admins);
  }

  return publicAdmin(admin);
}

export async function verifyAdminPassword(username, password) {
  const admin = await findAdminByUsername(username);
  if (!admin) return null;
  const ok = await bcrypt.compare(String(password || ''), admin.passwordHash);
  return ok ? admin : null;
}

export async function initAdmins() {
  const total = await countAdmins();
  if (total > 0) {
    console.log(`[admins] ${total} admin account(s) in database`);
    return { count: total };
  }

  const user = process.env.ADMIN_USER || 'admin';
  const pass = process.env.ADMIN_PASS || 'admin123';

  await createAdmin({
    username: user,
    password: pass,
    name: 'HK Herbals Admin',
    email: process.env.ORDER_NOTIFY_EMAIL || '',
  });

  console.log(`[admins] Created default admin "${user}" in database`);
  return { count: 1, seeded: true };
}

export function canRegisterOpen(count) {
  return count === 0;
}

export function canRegisterWithKey(setupKey) {
  const expected = process.env.ADMIN_SETUP_KEY?.trim();
  return Boolean(expected && setupKey && setupKey === expected);
}
