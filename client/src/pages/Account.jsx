import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import { api, local } from '../lib/api.js';
import { longDate, money } from '../lib/format.js';
import { useForm } from '../components/useForm.js';
import { Btn, Field, Img, NotFound, Section } from '../components/ui.jsx';

const TABS = [['/account', 'Overview'], ['/profile', 'Personal details'], ['/addresses', 'Addresses'], ['/orders', 'Orders'], ['/preferences', 'Beauty preferences']];

function Shell({ title, children }) {
  const { user, setUser } = useStore();
  const navigate = useNavigate();
  const signOut = async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
    navigate('/');
  };
  return (
    <Section><div className="acct">
      <nav className="side" aria-label="Account" style={{ position: 'static', display: 'flex', height: 'auto', padding: 0, font: '500 14px var(--sans)' }}>
        {TABS.map(([to, t]) => <NavLink key={to} to={to} end>{t}</NavLink>)}
        {user?.isAdmin && <Link to="/admin">Store admin</Link>}
        <button className="link" style={{ textAlign: 'left' }} onClick={signOut}>Sign out</button>
      </nav>
      <div><h1>{title}</h1>{children}</div>
    </div></Section>
  );
}

// Waits for the session check, then sends visitors to sign in.
const protect = (Page) => function Protected() {
  const { user } = useStore();
  if (user === undefined) return <Section><p>Loading…</p></Section>;
  return user ? <Page /> : <Navigate to="/sign-in" replace />;
};

// Loads one thing from the API.
function useData(path, pick) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api(path).then((d) => setData(d[pick])).catch((e) => setError(e.message)); }, [path, pick]);
  return [data, setData, error];
}
const Waiting = ({ error }) => <p>{error || 'Loading…'}</p>;

export function AuthPage({ register = false }) {
  const { user, setUser, toast } = useStore();
  const { bind, submit, failure, busy } = useForm(
    register ? { name: '', email: '', password: '' } : { email: '', password: '' }, { labels: { name: 'full name' } });
  if (user) return <Navigate to="/account" replace />;
  const send = submit(async (values) => {
    const d = await api(register ? '/auth/register' : '/auth/login', { method: 'POST', body: values });
    setUser(d.user);
    toast(register ? 'Account created.' : 'Signed in.');
  });
  return (
    <Section><div className="quiz">
      <h1>{register ? 'Create your account' : 'Sign in'}</h1>
      <form onSubmit={send} noValidate>
        {register && <Field {...bind('name', 'Full name')} autoComplete="name" />}
        <Field {...bind('email', 'Email')} type="email" autoComplete="email" />
        <Field {...bind('password', 'Password')} type="password" autoComplete={register ? 'new-password' : 'current-password'} />
        <p className="err" role="alert">{failure}</p>
        <button className="btn" disabled={busy}>{register ? 'Register' : 'Sign in'}</button>
      </form>
      <p style={{ marginTop: 18 }}>{register
        ? <>Already have one? <Link to="/sign-in">Sign in</Link></>
        : <>New here? <Link to="/register">Create an account</Link></>}</p>
    </div></Section>
  );
}

export const Overview = protect(function Overview() {
  const { user } = useStore();
  const [orders] = useData('/orders', 'orders');
  const [prefs] = useData('/preferences', 'preferences');
  return (
    <Shell title={`Hello, ${user.name.split(' ')[0]}`}>
      <p>{user.email}</p>
      <div className="pair">
        <div className="box"><h3>{orders ? orders.length : '…'}</h3><Link to="/orders">Orders</Link></div>
        <div className="box"><h3>{prefs ? Object.keys(prefs).length : '…'}</h3><Link to="/preferences">Saved preferences</Link></div>
      </div>
    </Shell>
  );
});

export const Profile = protect(function Profile() {
  const { user, setUser, toast } = useStore();
  const { bind, submit, failure, busy } = useForm(
    { name: user.name, email: user.email, phone: user.phone }, { optional: ['phone'], labels: { name: 'full name', phone: 'phone number' } });
  const save = submit(async (values) => {
    const d = await api('/profile', { method: 'PUT', body: values });
    setUser(d.user);
    toast('Details saved.');
  });
  return (
    <Shell title="Personal details">
      <form onSubmit={save} noValidate>
        <Field {...bind('name', 'Full name')} autoComplete="name" />
        <Field {...bind('email', 'Email')} type="email" autoComplete="email" />
        <Field {...bind('phone', 'Phone number')} type="tel" autoComplete="tel" />
        <p className="err" role="alert">{failure}</p>
        <button className="btn" disabled={busy}>Save details</button>
      </form>
    </Shell>
  );
});

export const Addresses = protect(function Addresses() {
  const { toast } = useStore();
  const [list, setList, error] = useData('/addresses', 'addresses');
  const empty = { street: '', city: '', state: '' };
  const { bind, submit, failure, busy, setValues } = useForm(empty, { labels: { street: 'street address' } });
  const add = submit(async (values) => {
    const d = await api('/addresses', { method: 'POST', body: values });
    setList(d.addresses);
    setValues(empty);
    toast('Address added.');
  });
  const remove = async (id) => {
    try { setList((await api(`/addresses/${id}`, { method: 'DELETE' })).addresses); } catch (e) { toast(e.message); }
  };
  return (
    <Shell title="Addresses">
      {!list ? <Waiting error={error} /> : list.length ? list.map((a) => (
        <div className="box" style={{ marginBottom: 10 }} key={a.id}>{a.street}, {a.city}, {a.state} <button className="link" onClick={() => remove(a.id)}>Remove</button></div>
      )) : <p>No saved addresses yet.</p>}
      <h3 style={{ marginTop: 24 }}>Add an address</h3>
      <form onSubmit={add} noValidate>
        <Field {...bind('street', 'Street address')} />
        <div className="pair"><Field {...bind('city', 'City')} /><Field {...bind('state', 'State')} /></div>
        <p className="err" role="alert">{failure}</p>
        <button className="btn" disabled={busy}>Add address</button>
      </form>
    </Shell>
  );
});

export const Orders = protect(function Orders() {
  const [orders, , error] = useData('/orders', 'orders');
  return (
    <Shell title="Orders">
      {!orders ? <Waiting error={error} /> : orders.length ? orders.map((o) => (
        <div className="box sum" style={{ marginBottom: 10 }} key={o.number}>
          <span><b>{o.number}</b><br /><span className="note">{longDate(o.createdAt)}</span></span>
          <span>{money(o.total)}<br /><Link to={`/orders/${o.number}`}>Details</Link></span>
        </div>
      )) : <><p>No orders yet.</p><Btn to="/shop">Start shopping</Btn></>}
    </Shell>
  );
});

export function OrderPage() {
  const { number } = useParams();
  const { user, by } = useStore();
  const [order, setOrder] = useState(undefined);
  useEffect(() => {
    if (user === undefined) return;
    const key = local.get('guestOrders', {})[number];
    api(`/orders/${encodeURIComponent(number)}`, { headers: key ? { 'x-order-key': key } : {} })
      .then((d) => setOrder(d.order)).catch(() => setOrder(null));
  }, [number, user]);
  if (order === undefined) return <Section><p>Loading…</p></Section>;
  if (order === null) return <NotFound />;
  const body = (<>
    <p className="note">{longDate(order.createdAt)}. Status: {order.status}.</p>
    {order.items.map((i, n) => (
      <div className="line-item" key={n}>
        <Img name={by(i.id)?.card || i.id} alt={i.name} className={by(i.id)?.card ? 'fit' : undefined} />
        <div><p><b>{i.name}</b></p><p className="note">{i.variant} × {i.qty}</p></div>
        <p>{money(i.price * i.qty)}</p>
      </div>
    ))}
    <div className="sum"><span>{order.method}</span><span>{money(order.fee)}</span></div>
    <div className="sum total"><span>Total</span><span>{money(order.total)}</span></div>
    <p>Delivering to {order.address}</p>
  </>);
  return user ? <Shell title={`Order ${order.number}`}>{body}</Shell> : <Section><h1>Order {order.number}</h1>{body}</Section>;
}

export const Preferences = protect(function Preferences() {
  const { toast } = useStore();
  const [prefs, setPrefs, error] = useData('/preferences', 'preferences');
  const remove = async () => {
    try { setPrefs((await api('/preferences', { method: 'DELETE' })).preferences); } catch (e) { toast(e.message); }
  };
  const boxes = [['skin analysis', 'Skin analysis'], ['shade match', 'Shade match']];
  return (
    <Shell title="Saved beauty preferences">
      {!prefs ? <Waiting error={error} /> : Object.keys(prefs).length ? <>
        {boxes.map(([k, t]) => prefs[k] && <div className="box" style={{ marginBottom: 10 }} key={k}><h3>{t}</h3><p>{prefs[k]}</p></div>)}
        <button className="btn ghost" onClick={remove}>Delete saved preferences</button>
      </> : <><p>Nothing saved yet.</p><Btn to="/match">Find Your Match</Btn></>}
    </Shell>
  );
});
