import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openDatabase } from '../src/db.js';
import { createApp } from '../src/app.js';

let server, base, db;
before(async () => {
  db = openDatabase(':memory:');
  server = createApp(db).listen(0);
  await new Promise((done) => server.once('listening', done));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());

async function call(path, { method = 'GET', body, cookie, headers } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(cookie && { cookie }), ...headers },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, body: await res.json(), cookie: res.headers.get('set-cookie')?.split(';')[0] };
}

const delivery = { name: 'Ada Test', email: 'ada@example.com', phone: '08000000000', street: '1 Test Street', city: 'Ikeja', state: 'Lagos', shipping: 'standard' };

test('the catalogue is served', async () => {
  const { body } = await call('/products');
  assert.equal(body.products.length, 33);
  assert.ok(body.featured.length);
});

test('accounts need a strong enough password and a real match', async () => {
  const account = { name: 'Ada', email: 'ada@example.com', password: 'correct-horse' };
  assert.equal((await call('/auth/register', { method: 'POST', body: { ...account, password: 'short' } })).status, 400);
  const made = await call('/auth/register', { method: 'POST', body: account });
  assert.equal(made.status, 201);
  assert.equal(made.body.user.password, undefined);
  assert.equal((await call('/auth/register', { method: 'POST', body: account })).status, 409);
  assert.equal((await call('/auth/login', { method: 'POST', body: { ...account, password: 'wrong-password' } })).status, 401);
  const login = await call('/auth/login', { method: 'POST', body: account });
  assert.equal((await call('/auth/me', { cookie: login.cookie })).body.user.email, account.email);
  await call('/auth/logout', { method: 'POST', body: {}, cookie: login.cookie });
  assert.equal((await call('/auth/me', { cookie: login.cookie })).body.user, null);
});

test('the server sets prices, not the browser', async () => {
  const items = [{ id: 'primer', size: 0, qty: 2, price: 1 }];
  const { status, body } = await call('/orders', { method: 'POST', body: { ...delivery, items } });
  assert.equal(status, 201);
  assert.equal(body.order.total, 12000 * 2 + 3000);
  assert.equal(body.order.status, 'awaiting payment');

  // only the person who placed a guest order can read it
  assert.equal((await call(`/orders/${body.order.number}`)).status, 404);
  const mine = await call(`/orders/${body.order.number}`, { headers: { 'x-order-key': body.guestKey } });
  assert.equal(mine.status, 200);
});

test('bad orders are rejected', async () => {
  for (const items of [[], [{ id: 'nope', qty: 1 }], [{ id: 'primer', qty: 0 }], [{ id: 'lipstick', qty: 1 }]]) {
    assert.equal((await call('/orders', { method: 'POST', body: { ...delivery, items } })).status, 400);
  }
});

test('one customer cannot see or change another customer’s things', async () => {
  const make = (email) => call('/auth/register', { method: 'POST', body: { name: 'A', email, password: 'password-123' } });
  const one = (await make('one@example.com')).cookie;
  const two = (await make('two@example.com')).cookie;
  const added = await call('/addresses', { method: 'POST', cookie: one, body: { street: 's', city: 'c', state: 'st' } });
  await call(`/addresses/${added.body.addresses[0].id}`, { method: 'DELETE', cookie: two, body: {} });
  assert.equal((await call('/addresses', { cookie: one })).body.addresses.length, 1);
  const order = await call('/orders', { method: 'POST', cookie: one, body: { ...delivery, items: [{ id: 'primer', size: 0, qty: 1 }] } });
  assert.equal((await call(`/orders/${order.body.order.number}`, { cookie: two })).status, 404);
  assert.equal((await call('/orders', { cookie: two })).body.orders.length, 0);
});

test('preferences need consent and a signed-in customer', async () => {
  const body = { kind: 'shade match', summary: 'AU-07W', consent: false };
  assert.equal((await call('/preferences', { method: 'PUT', body })).status, 401);
  const { cookie } = await call('/auth/register', { method: 'POST', body: { name: 'B', email: 'b@example.com', password: 'password-123' } });
  assert.equal((await call('/preferences', { method: 'PUT', cookie, body })).status, 400);
  assert.equal((await call('/preferences', { method: 'PUT', cookie, body: { ...body, consent: true } })).status, 200);
});

test('stock is counted down, never oversold, and returned on cancel', async () => {
  const boss = await call('/auth/register', { method: 'POST', body: { name: 'Boss', email: 'boss@example.com', password: 'password-123' } });
  assert.equal((await call('/admin/orders')).status, 401);
  assert.equal((await call('/admin/orders', { cookie: boss.cookie })).status, 403);
  db.prepare('UPDATE users SET is_admin = 1 WHERE email = ?').run('boss@example.com');
  const cookie = boss.cookie;
  const set = (qty) => call('/admin/stock', { method: 'PUT', cookie, body: { items: [{ id: 'body-oil', size: 0, shade: -1, qty }] } });
  const left = async () => (await call('/admin/stock', { cookie })).body.products.find((p) => p.id === 'body-oil').variants[0].qty;
  const soldOut = async () => (await call('/products/body-oil')).body.product.soldOut;
  const buy = (qty) => call('/orders', { method: 'POST', body: { ...delivery, items: [{ id: 'body-oil', size: 0, qty }] } });

  assert.equal((await set(-1)).status, 400);
  await set(3);
  assert.equal((await buy(4)).status, 409);
  assert.equal(await left(), 3);
  const order = await buy(3);
  assert.equal(order.status, 201);
  assert.equal(order.body.order.reserved, undefined);
  assert.equal(await left(), 0);
  assert.deepEqual(await soldOut(), ['0:-1']);
  assert.equal((await buy(1)).status, 409);

  // one failing line must not count down the others
  await set(2);
  const mixed = [{ id: 'body-oil', size: 0, qty: 1 }, { id: 'body-oil', size: 0, qty: 2 }];
  assert.equal((await call('/orders', { method: 'POST', body: { ...delivery, items: mixed } })).status, 409);
  assert.equal(await left(), 2);

  const change = (status) => call(`/admin/orders/${order.body.order.number}/status`, { method: 'PUT', cookie, body: { status } });
  assert.equal((await change('paid')).body.order.status, 'paid');
  assert.equal((await change('cancelled')).status, 200);
  assert.equal(await left(), 5);
  assert.equal((await change('cancelled')).status, 200);
  assert.equal(await left(), 5); // not returned twice
  assert.equal((await change('paid')).status, 409);

  await set(null); // stop tracking
  assert.equal((await buy(10)).status, 201);
});
