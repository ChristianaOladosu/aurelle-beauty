import express from 'express';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { allProducts, featuredIds, findProduct } from './db.js';
import { hashPassword, checkPassword, newToken, hashToken, readCookie, rateLimit } from './security.js';
import { BadRequest, text, email, phone } from './validate.js';
import { buildOrder } from './orders.js';
import { LOW, withAvailability, stockList, setStock, transaction, reserve, release } from './stock.js';

const STATUSES = ['awaiting payment', 'paid', 'packed', 'sent', 'delivered', 'cancelled'];

const SESSION = 'au_session';
const MONTH = 30 * 24 * 60 * 60 * 1000;
// Express 4 does not catch errors from async handlers on its own.
const safe = (handler) => (req, res, next) => handler(req, res, next).catch(next);
const publicUser = (u) => ({ name: u.name, email: u.email, phone: u.phone, isAdmin: !!u.is_admin });

export function createApp(db, { production = false, staticDir } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '50kb' }));
  app.use((req, res, next) => {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' });
    next();
  });

  const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: production, path: '/' };

  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    // Changes must be sent as JSON, which other websites cannot do without permission.
    if (['POST', 'PUT', 'DELETE'].includes(req.method) && !req.is('application/json')) {
      return res.status(415).json({ error: 'Send JSON.' });
    }
    const token = readCookie(req, SESSION);
    req.user = token
      ? db.prepare(`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
          WHERE s.token_hash = ? AND s.expires_at > ?`).get(hashToken(token), Date.now())
      : undefined;
    next();
  });

  const signedIn = (req, res, next) => (req.user ? next() : res.status(401).json({ error: 'Please sign in.' }));

  function startSession(res, userId) {
    const token = newToken();
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
    db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
      .run(hashToken(token), userId, Date.now() + MONTH);
    res.cookie(SESSION, token, { ...cookieOptions, maxAge: MONTH });
  }

  // ---------- catalogue ----------
  app.get('/api/products', (req, res) => res.json({ products: withAvailability(db, allProducts(db)), featured: featuredIds(db) }));
  app.get('/api/products/:id', (req, res) => {
    const product = findProduct(db, req.params.id);
    product ? res.json({ product: withAvailability(db, [product])[0] }) : res.status(404).json({ error: 'Product not found.' });
  });

  // ---------- accounts ----------
  const authLimit = rateLimit({ max: 20, windowMs: 10 * 60 * 1000 });

  app.post('/api/auth/register', authLimit, safe(async (req, res) => {
    const name = text(req.body.name, 'full name');
    const address = email(req.body.email);
    const password = String(req.body.password || '');
    if (password.length < 8 || password.length > 200) throw new BadRequest('Use a password of at least 8 characters.');
    const hash = await hashPassword(password);
    let id;
    try {
      id = db.prepare('INSERT INTO users (email, name, password) VALUES (?, ?, ?)').run(address, name, hash).lastInsertRowid;
    } catch (error) {
      if (/UNIQUE/.test(error.message)) throw new BadRequest('That email already has an account. Sign in instead.', 409);
      throw error;
    }
    startSession(res, id);
    res.status(201).json({ user: { name, email: address, phone: '', isAdmin: false } });
  }));

  app.post('/api/auth/login', authLimit, safe(async (req, res) => {
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email(req.body.email));
    const ok = user && (await checkPassword(String(req.body.password || '').slice(0, 200), user.password));
    if (!ok) throw new BadRequest('That email or password is not correct.', 401);
    startSession(res, user.id);
    res.json({ user: publicUser(user) });
  }));

  app.post('/api/auth/logout', (req, res) => {
    const token = readCookie(req, SESSION);
    if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token));
    res.clearCookie(SESSION, cookieOptions).json({ ok: true });
  });

  app.get('/api/auth/me', (req, res) => res.json({ user: req.user ? publicUser(req.user) : null }));

  app.put('/api/profile', signedIn, (req, res) => {
    const name = text(req.body.name, 'full name');
    const address = email(req.body.email);
    const number = phone(req.body.phone, { optional: true });
    try {
      db.prepare('UPDATE users SET name = ?, email = ?, phone = ? WHERE id = ?').run(name, address, number, req.user.id);
    } catch (error) {
      if (/UNIQUE/.test(error.message)) throw new BadRequest('Another account already uses that email.', 409);
      throw error;
    }
    res.json({ user: { name, email: address, phone: number, isAdmin: !!req.user.is_admin } });
  });

  // ---------- addresses ----------
  const addresses = (userId) =>
    db.prepare('SELECT id, street, city, state FROM addresses WHERE user_id = ? ORDER BY id').all(userId);

  app.get('/api/addresses', signedIn, (req, res) => res.json({ addresses: addresses(req.user.id) }));
  app.post('/api/addresses', signedIn, (req, res) => {
    if (addresses(req.user.id).length >= 10) throw new BadRequest('You can save up to 10 addresses.');
    db.prepare('INSERT INTO addresses (user_id, street, city, state) VALUES (?, ?, ?, ?)').run(
      req.user.id, text(req.body.street, 'street address', { max: 200 }), text(req.body.city, 'city'), text(req.body.state, 'state'));
    res.status(201).json({ addresses: addresses(req.user.id) });
  });
  app.delete('/api/addresses/:id', signedIn, (req, res) => {
    db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user.id);
    res.json({ addresses: addresses(req.user.id) });
  });

  // ---------- beauty preferences (saved only when the customer agrees) ----------
  const preferences = (userId) => Object.fromEntries(
    db.prepare('SELECT kind, summary FROM preferences WHERE user_id = ?').all(userId).map((r) => [r.kind, r.summary]));

  app.get('/api/preferences', signedIn, (req, res) => res.json({ preferences: preferences(req.user.id) }));
  app.put('/api/preferences', signedIn, (req, res) => {
    const { kind, summary, consent } = req.body;
    if (!['skin analysis', 'shade match'].includes(kind)) throw new BadRequest('Unknown preference.');
    if (consent !== true) throw new BadRequest('Tick the box to save.');
    db.prepare(`INSERT INTO preferences (user_id, kind, summary) VALUES (?, ?, ?)
      ON CONFLICT(user_id, kind) DO UPDATE SET summary = excluded.summary`)
      .run(req.user.id, kind, text(summary, 'summary', { max: 500 }));
    res.json({ preferences: preferences(req.user.id) });
  });
  app.delete('/api/preferences', signedIn, (req, res) => {
    db.prepare('DELETE FROM preferences WHERE user_id = ?').run(req.user.id);
    res.json({ preferences: {} });
  });

  // ---------- orders ----------
  // "reserved" is our own stock bookkeeping, so it is not sent out.
  const readOrder = (row) => {
    const { reserved, ...order } = JSON.parse(row.data);
    return { ...order, status: row.status, createdAt: row.created_at };
  };

  app.post('/api/orders', rateLimit({ max: 30, windowMs: 10 * 60 * 1000 }), (req, res) => {
    const order = buildOrder(db, req.body);
    // Guests get a private key so only their browser can open the order again.
    const guestKey = req.user ? null : newToken();
    // Counting down stock and saving the order succeed or fail together.
    transaction(db, () => {
      const reserved = reserve(db, order.items);
      db.prepare('INSERT INTO orders (number, user_id, guest_hash, status, data) VALUES (?, ?, ?, ?, ?)').run(
        order.number, req.user?.id ?? null, guestKey && hashToken(guestKey), 'awaiting payment', JSON.stringify({ ...order, reserved }));
    });
    const row = db.prepare('SELECT * FROM orders WHERE number = ?').get(order.number);
    res.status(201).json({ order: readOrder(row), guestKey });
  });

  app.get('/api/orders', signedIn, (req, res) => {
    const rows = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY rowid DESC').all(req.user.id);
    res.json({ orders: rows.map(readOrder) });
  });

  app.get('/api/orders/:number', (req, res) => {
    const row = db.prepare('SELECT * FROM orders WHERE number = ?').get(req.params.number);
    const key = req.get('x-order-key');
    const allowed = row && ((req.user && row.user_id === req.user.id) || (key && row.guest_hash === hashToken(key)));
    allowed ? res.json({ order: readOrder(row) }) : res.status(404).json({ error: 'Order not found.' });
  });

  // ---------- admin ----------
  const adminOnly = (req, res, next) => (req.user?.is_admin ? next() : res.status(req.user ? 403 : 401).json({ error: 'Admins only.' }));
  app.use('/api/admin', adminOnly);

  app.get('/api/admin/orders', (req, res) => {
    const rows = db.prepare('SELECT * FROM orders ORDER BY rowid DESC LIMIT 500').all();
    res.json({ orders: rows.map(readOrder), statuses: STATUSES });
  });

  app.put('/api/admin/orders/:number/status', (req, res) => {
    const { status } = req.body;
    if (!STATUSES.includes(status)) throw new BadRequest('Unknown status.');
    transaction(db, () => {
      const row = db.prepare('SELECT * FROM orders WHERE number = ?').get(req.params.number);
      if (!row) throw new BadRequest('Order not found.', 404);
      if (row.status === status) return;
      if (row.status === 'cancelled') throw new BadRequest('A cancelled order cannot be reopened.', 409);
      if (status === 'cancelled') {
        if (row.status === 'delivered') throw new BadRequest('A delivered order cannot be cancelled.', 409);
        release(db, JSON.parse(row.data).reserved);
      }
      db.prepare('UPDATE orders SET status = ? WHERE number = ?').run(status, row.number);
    });
    res.json({ order: readOrder(db.prepare('SELECT * FROM orders WHERE number = ?').get(req.params.number)) });
  });

  app.get('/api/admin/stock', (req, res) => res.json({ products: stockList(db), low: LOW }));
  app.put('/api/admin/stock', (req, res) => {
    setStock(db, req.body.items);
    res.json({ products: stockList(db), low: LOW });
  });

  app.post('/api/newsletter', rateLimit({ max: 10, windowMs: 10 * 60 * 1000 }), (req, res) => {
    db.prepare('INSERT OR IGNORE INTO subscribers (email) VALUES (?)').run(email(req.body.email));
    res.status(201).json({ ok: true });
  });

  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

  // ---------- the built React app ----------
  if (staticDir && existsSync(staticDir)) {
    app.use(express.static(staticDir));
    app.get('*', (req, res) => res.sendFile(join(staticDir, 'index.html')));
  }

  app.use((error, req, res, next) => {
    const status = error.status || 500;
    if (status >= 500) console.error(error);
    res.status(status).json({ error: status >= 500 ? 'Something went wrong. Please try again.' : error.message });
  });

  return app;
}
