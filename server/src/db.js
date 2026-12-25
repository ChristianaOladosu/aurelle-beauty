import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { PRODUCTS, FEATURED } from './catalogue.js';

export function openDatabase(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, position INTEGER NOT NULL, featured INTEGER, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '', password TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS addresses (
      id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      street TEXT NOT NULL, city TEXT NOT NULL, state TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS preferences (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, kind TEXT NOT NULL, summary TEXT NOT NULL,
      PRIMARY KEY (user_id, kind));
    CREATE TABLE IF NOT EXISTS orders (
      number TEXT PRIMARY KEY, user_id INTEGER REFERENCES users(id) ON DELETE SET NULL, guest_hash TEXT,
      status TEXT NOT NULL, data TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
    -- A variant with no row is "not tracked" and can always be bought. shade is -1 when there is none.
    CREATE TABLE IF NOT EXISTS stock (
      product_id TEXT NOT NULL, size INTEGER NOT NULL, shade INTEGER NOT NULL, qty INTEGER NOT NULL CHECK (qty >= 0),
      PRIMARY KEY (product_id, size, shade));
    CREATE TABLE IF NOT EXISTS subscribers (email TEXT PRIMARY KEY, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
  `);
  // Older databases do not have the admin column yet.
  if (!db.prepare('PRAGMA table_info(users)').all().some((c) => c.name === 'is_admin')) {
    db.exec('ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0');
  }
  seed(db);
  return db;
}

// The catalogue file is the source of truth, so edits there show up on the next restart.
function seed(db) {
  const upsert = db.prepare(`INSERT INTO products (id, position, featured, data) VALUES (?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET position = excluded.position, featured = excluded.featured, data = excluded.data`);
  for (const p of PRODUCTS) {
    const featured = FEATURED.indexOf(p.id);
    upsert.run(p.id, p.order, featured < 0 ? null : featured, JSON.stringify(p));
  }
}

export const allProducts = (db) =>
  db.prepare('SELECT data FROM products ORDER BY position').all().map((r) => JSON.parse(r.data));
export const featuredIds = (db) =>
  db.prepare('SELECT id FROM products WHERE featured IS NOT NULL ORDER BY featured').all().map((r) => r.id);
export const findProduct = (db, id) => {
  const row = db.prepare('SELECT data FROM products WHERE id = ?').get(String(id));
  return row ? JSON.parse(row.data) : null;
};
