import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import { api, local } from '../lib/api.js';
import { money } from '../lib/format.js';
import { useForm } from '../components/useForm.js';
import { EmptyBag, Lines } from '../components/Bag.jsx';
import { Btn, Field, Head, NotFound, Section } from '../components/ui.jsx';

// Matches server/src/orders.js, which has the final say on the fee.
const SHIP = { standard: ['Standard delivery', 3000], express: ['Express delivery', 6000] };

export function BagPage() {
  const { count, subtotal } = useStore();
  return (
    <Section>
      <Head title="Your bag" />
      {count ? <div className="two">
        <div><Lines /></div>
        <div className="box">
          <div className="sum total" style={{ border: 0 }}><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <p className="note">Delivery is added at checkout.</p>
          <div className="actions"><Btn to="/checkout">Checkout</Btn><Btn to="/shop" kind="ghost">Continue Shopping</Btn></div>
        </div>
      </div> : <EmptyBag />}
    </Section>
  );
}

export function Checkout() {
  const { count, user } = useStore();
  if (user === undefined) return <Section><p>Loading…</p></Section>;
  if (!count) return <Section><Head title="Checkout" /><EmptyBag /></Section>;
  return <CheckoutForm />;
}

function CheckoutForm() {
  const { user, lines, subtotal, shipping, setShipping, setBag, refresh } = useStore();
  const navigate = useNavigate();
  const labels = { phone: 'phone number', name: 'full name', street: 'street address' };
  const { bind, submit, failure, busy, setValues } = useForm(
    { email: user?.email || '', phone: user?.phone || '', name: user?.name || '', street: '', city: '', state: '' }, { labels });

  useEffect(() => {
    if (!user) return;
    api('/addresses').then(({ addresses: [first] }) => {
      if (first) setValues((v) => (v.street ? v : { ...v, street: first.street, city: first.city, state: first.state }));
    }).catch(() => {});
  }, [user, setValues]);

  const fee = SHIP[shipping][1];
  const place = submit(async (values) => {
    const items = lines.map(({ id, size, shade, qty }) => ({ id, size, shade, qty }));
    let placed;
    try {
      placed = await api('/orders', { method: 'POST', body: { ...values, shipping, items } });
    } catch (error) {
      if (error.status === 409) refresh(); // something sold out while they were shopping
      throw error;
    }
    const { order, guestKey } = placed;
    if (guestKey) local.set('guestOrders', { ...local.get('guestOrders', {}), [order.number]: guestKey });
    navigate('/order-confirmation', { state: { number: order.number } });
    setBag([]);
    refresh();
  });

  return (
    <Section>
      <Head title="Checkout" />
      <p className="note">This is a preview. No payment is taken and nothing is delivered.</p>
      <div className="two">
        <form onSubmit={place} noValidate>
          <h3>Contact</h3>
          <Field {...bind('email', 'Email')} type="email" autoComplete="email" />
          <Field {...bind('phone', 'Phone number')} type="tel" autoComplete="tel" />
          <h3>Delivery address</h3>
          <Field {...bind('name', 'Full name')} autoComplete="name" />
          <Field {...bind('street', 'Street address')} autoComplete="street-address" />
          <div className="pair">
            <Field {...bind('city', 'City')} autoComplete="address-level2" />
            <Field {...bind('state', 'State')} autoComplete="address-level1" />
          </div>
          <fieldset><legend>Delivery method</legend>
            {Object.entries(SHIP).map(([k, [name, price]]) => (
              <label className="check" key={k} htmlFor={`s-${k}`}>
                <input type="radio" name="ship" id={`s-${k}`} checked={shipping === k} onChange={() => setShipping(k)} /> {name}, {money(price)} (sample fee)
              </label>
            ))}
          </fieldset>
          <fieldset><legend>Payment</legend><p className="note">Online payment is not connected yet. Your order will be saved as “awaiting payment”.</p></fieldset>
          <p className="err" role="alert">{failure}</p>
          <button className="btn" id="paybtn" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button>
        </form>
        <details className="box" open={innerWidth > 960}>
          <summary>Order summary, {money(subtotal + fee)}</summary>
          <Lines edit={false} />
          <div className="sum"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          <div className="sum"><span>Delivery</span><span>{money(fee)}</span></div>
          <div className="sum total"><span>Total</span><span>{money(subtotal + fee)}</span></div>
        </details>
      </div>
    </Section>
  );
}

export function Confirmation() {
  const number = useLocation().state?.number;
  const [order, setOrder] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!number) return;
    const key = local.get('guestOrders', {})[number];
    api(`/orders/${number}`, { headers: key ? { 'x-order-key': key } : {} }).then((d) => setOrder(d.order)).catch(() => setFailed(true));
  }, [number]);
  if (!number) return <NotFound />;
  return (
    <Section><div className="empty">
      <div className="eyebrow">Order {number}</div>
      {order ? <>
        <h1>Thank you, {order.name.split(' ')[0]}.</h1>
        <p>Your order for {money(order.total)} is saved. No payment was taken and nothing will be delivered yet.</p>
      </> : <p>{failed ? 'Your order was saved, but we could not show it just now.' : 'Loading your order…'}</p>}
      <div className="actions" style={{ justifyContent: 'center' }}>
        <Link className="btn" to={`/orders/${number}`}>View order</Link>
        <Btn to="/shop" kind="ghost">Continue Shopping</Btn>
      </div>
    </div></Section>
  );
}
