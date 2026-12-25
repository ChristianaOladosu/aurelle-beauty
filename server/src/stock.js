import { allProducts, findProduct } from './db.js';
import { BadRequest } from './validate.js';

export const LOW = 5;

// Every size and shade combination a product is sold in.
export function variants(product) {
  return product.sizes.flatMap(([sizeName], size) => (product.shades || [[null]]).map(([shadeName], shade) => ({
    size, shade: product.shades ? shade : -1,
    label: [product.sizes.length > 1 ? sizeName : '', shadeName].filter(Boolean).join(', ') || 'One size',
  })));
}

const rowsByKey = (db) => new Map(db.prepare('SELECT * FROM stock').all().map((r) => [`${r.product_id}:${r.size}:${r.shade}`, r.qty]));

// Customers only learn what is sold out, never how many are left.
export function withAvailability(db, products) {
  const stock = rowsByKey(db);
  return products.map((p) => ({
    ...p,
    soldOut: variants(p).filter((v) => stock.get(`${p.id}:${v.size}:${v.shade}`) === 0).map((v) => `${v.size}:${v.shade}`),
  }));
}

export function stockList(db) {
  const stock = rowsByKey(db);
  return allProducts(db).map((p) => ({
    id: p.id, name: p.name, col: p.col,
    variants: variants(p).map((v) => ({ ...v, qty: stock.get(`${p.id}:${v.size}:${v.shade}`) ?? null })),
  }));
}

export function setStock(db, items) {
  if (!Array.isArray(items) || !items.length || items.length > 200) throw new BadRequest('Nothing to save.');
  for (const { id, size, shade, qty } of items) {
    const product = findProduct(db, id);
    if (!product || !variants(product).some((v) => v.size === size && v.shade === shade)) throw new BadRequest('Unknown product option.');
    if (qty !== null && !(Number.isInteger(qty) && qty >= 0 && qty <= 100000)) throw new BadRequest('Stock must be a whole number, 0 or more.');
  }
  transaction(db, () => {
    for (const { id, size, shade, qty } of items) {
      if (qty === null) db.prepare('DELETE FROM stock WHERE product_id = ? AND size = ? AND shade = ?').run(id, size, shade);
      else db.prepare(`INSERT INTO stock (product_id, size, shade, qty) VALUES (?, ?, ?, ?)
        ON CONFLICT(product_id, size, shade) DO UPDATE SET qty = excluded.qty`).run(id, size, shade, qty);
    }
  });
}

export function transaction(db, work) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

// Call inside a transaction. Takes the items off the shelf and returns what was actually counted down.
export function reserve(db, items) {
  const taken = [];
  for (const item of items) {
    const key = [item.id, item.size, item.shade ?? -1];
    const row = db.prepare('SELECT qty FROM stock WHERE product_id = ? AND size = ? AND shade = ?').get(...key);
    if (!row) continue;
    if (row.qty < item.qty) {
      const name = item.variant ? `${item.name} (${item.variant})` : item.name;
      throw new BadRequest(row.qty ? `Only ${row.qty} left of ${name}. Lower the quantity.` : `${name} is sold out. Remove it from your bag.`, 409);
    }
    db.prepare('UPDATE stock SET qty = qty - ? WHERE product_id = ? AND size = ? AND shade = ?').run(item.qty, ...key);
    taken.push({ id: item.id, size: item.size, shade: item.shade ?? -1, qty: item.qty });
  }
  return taken;
}

export function release(db, taken = []) {
  for (const { id, size, shade, qty } of taken) {
    db.prepare('UPDATE stock SET qty = qty + ? WHERE product_id = ? AND size = ? AND shade = ?').run(qty, id, size, shade);
  }
}
