import { randomBytes } from 'node:crypto';
import { findProduct } from './db.js';
import { BadRequest, text, email, phone } from './validate.js';

export const SHIPPING = { standard: ['Standard delivery', 3000], express: ['Express delivery', 6000] };

// Prices always come from the database. Anything the browser says about price is ignored.
export function buildOrder(db, body = {}) {
  const lines = Array.isArray(body.items) ? body.items : [];
  if (!lines.length || lines.length > 50) throw new BadRequest('Your bag is empty.');

  const items = lines.map((line) => {
    const product = findProduct(db, line?.id);
    if (!product) throw new BadRequest('A product in your bag is no longer available.');
    const { size = 0, shade = null, qty } = line;
    if (!Number.isInteger(size) || !product.sizes[size]) throw new BadRequest(`Choose a size for ${product.name}.`);
    if (product.shades && !(Number.isInteger(shade) && product.shades[shade])) {
      throw new BadRequest(`Choose a shade for ${product.name}.`);
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) throw new BadRequest('Quantity must be from 1 to 10.');
    const variant = [
      product.sizes.length > 1 ? product.sizes[size][0] : '',
      product.shades ? product.shades[shade][0] : '',
    ].filter(Boolean).join(', ');
    return { id: product.id, name: product.name, size, shade: product.shades ? shade : null, variant, qty, price: product.sizes[size][1] };
  });

  if (!Object.hasOwn(SHIPPING, body.shipping)) throw new BadRequest('Choose a delivery method.');
  const [method, fee] = SHIPPING[body.shipping];
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);

  return {
    number: 'AU' + randomBytes(4).toString('hex').toUpperCase(),
    name: text(body.name, 'full name'),
    email: email(body.email),
    phone: phone(body.phone),
    address: [text(body.street, 'street address', { max: 200 }), text(body.city, 'city'), text(body.state, 'state')].join(', '),
    items, method, fee, subtotal, total: subtotal + fee,
  };
}
