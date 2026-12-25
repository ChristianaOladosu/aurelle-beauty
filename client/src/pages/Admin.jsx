import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import { api } from '../lib/api.js';
import { COL, longDate, money } from '../lib/format.js';
import { Btn, Section } from '../components/ui.jsx';

// The server checks every admin request too; this only decides what to show.
function AdminShell({ title, children }) {
  const { user } = useStore();
  if (user === undefined) return <Section><p>Loading…</p></Section>;
  if (!user) return <Navigate to="/sign-in" replace />;
  if (!user.isAdmin) return <Section><div className="empty"><h1>Admins only.</h1><Btn to="/">Go home</Btn></div></Section>;
  return (
    <Section className="admin">
      <div className="eyebrow">Store admin</div>
      <h1>{title}</h1>
      <div className="tabs" role="navigation" aria-label="Admin">
        <NavLink to="/admin" end className="chip">Orders</NavLink>
        <NavLink to="/admin/stock" className="chip">Stock</NavLink>
      </div>
      {children}
    </Section>
  );
}

export const AdminOrders = () => <AdminShell title="Orders"><Orders /></AdminShell>;
export const AdminStock = () => <AdminShell title="Stock"><Stock /></AdminShell>;

function Orders() {
  const { toast, refresh } = useStore();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');

  const load = () => api('/admin/orders').then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const change = async (order, status) => {
    if (status === 'cancelled' && !confirm(`Cancel order ${order.number}? Its items go back into stock. You cannot reopen it.`)) return;
    try {
      const d = await api(`/admin/orders/${order.number}/status`, { method: 'PUT', body: { status } });
      setData((old) => ({ ...old, orders: old.orders.map((o) => (o.number === order.number ? d.order : o)) }));
      toast(`Order ${order.number}: ${status}.`);
      refresh();
    } catch (e) { toast(e.message); load(); }
  };

  if (!data) return <p>{error || 'Loading…'}</p>;
  const shown = data.orders.filter((o) => !filter || o.status === filter);
  return (<>
    <div className="tabs" role="group" aria-label="Filter by status">
      {['', ...data.statuses].map((s) => (
        <button key={s} className="chip" aria-pressed={filter === s} onClick={() => setFilter(s)}>
          {s || 'all'} ({data.orders.filter((o) => !s || o.status === s).length})
        </button>
      ))}
      <button className="link" onClick={load}>Check for new orders</button>
    </div>
    {!shown.length && <p>No orders here yet.</p>}
    {shown.map((o) => (
      <details className="box order" key={o.number}>
        <summary>
          <span><b>{o.number}</b> · {o.name}<br /><span className="note">{longDate(o.createdAt)}</span></span>
          <span className="right">{money(o.total)}<br /><span className={`badge ${o.status === 'cancelled' ? 'bad' : ''}`}>{o.status}</span></span>
        </summary>
        <p><a href={`tel:${o.phone}`}>{o.phone}</a><br /><a href={`mailto:${o.email}`}>{o.email}</a><br />{o.address}</p>
        <ul>{o.items.map((i, n) => <li key={n}>{i.qty} × {i.name}{i.variant && ` (${i.variant})`}, {money(i.price * i.qty)}</li>)}</ul>
        <p className="note">{o.method}: {money(o.fee)}</p>
        {o.status === 'cancelled' ? <p>This order was cancelled.</p> : (
          <div className="field"><label htmlFor={`st-${o.number}`}>Status</label>
            <select id={`st-${o.number}`} value={o.status} onChange={(e) => change(o, e.target.value)}>
              {data.statuses.filter((s) => s !== 'cancelled' || o.status !== 'delivered').map((s) => <option key={s}>{s}</option>)}
            </select></div>
        )}
      </details>
    ))}
  </>);
}

function Stock() {
  const { toast, refresh } = useStore();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [only, setOnly] = useState(false);

  useEffect(() => { api('/admin/stock').then(setData).catch((e) => setError(e.message)); }, []);
  if (!data) return <p>{error || 'Loading…'}</p>;

  const { low } = data;
  const isLow = (v) => v.qty !== null && v.qty <= low;
  const all = data.products.flatMap((p) => p.variants);
  const out = all.filter((v) => v.qty === 0).length;
  const running = all.filter((v) => isLow(v) && v.qty > 0).length;
  const shown = data.products.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()) && (!only || p.variants.some(isLow)));

  const save = async (items) => {
    try {
      setData(await api('/admin/stock', { method: 'PUT', body: { items } }));
      toast('Stock saved.');
      refresh();
      return true;
    } catch (e) { toast(e.message); return false; }
  };

  return (<>
    <p><b>{out}</b> sold out · <b>{running}</b> running low ({low} or fewer)</p>
    <p className="note">An empty box means stock is not counted, so customers can always buy it. Enter 0 to show “Sold out”.</p>
    <div className="field"><label htmlFor="find">Find a product</label><input id="find" type="search" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
    <label className="check" htmlFor="only"><input id="only" type="checkbox" checked={only} onChange={(e) => setOnly(e.target.checked)} /> Show only sold out and low stock</label>
    {shown.map((p) => <ProductStock key={p.id} product={p} isLow={isLow} save={save} />)}
    <p><Link to="/admin">Back to orders</Link></p>
  </>);
}

function ProductStock({ product, isLow, save }) {
  const [draft, setDraft] = useState({});
  const key = (v) => `${v.size}:${v.shade}`;
  const changed = product.variants.filter((v) => draft[key(v)] !== undefined && draft[key(v)] !== String(v.qty ?? ''));
  const submit = async (e) => {
    e.preventDefault();
    const items = changed.map((v) => ({ id: product.id, size: v.size, shade: v.shade, qty: draft[key(v)] === '' ? null : Number(draft[key(v)]) }));
    if (await save(items)) setDraft({});
  };
  const out = product.variants.filter((v) => v.qty === 0).length;
  return (
    <details className="box order">
      <summary>
        <span><b>{product.name}</b><br /><span className="note">{COL[product.col]}</span></span>
        <span className="right">{out > 0 ? <span className="badge bad">{out} sold out</span> : product.variants.some(isLow) ? <span className="badge">low</span> : null}</span>
      </summary>
      <form onSubmit={submit}>
        {product.variants.map((v) => (
          <div className="stockrow" key={key(v)}>
            <label htmlFor={`${product.id}-${key(v)}`}>{v.label}</label>
            <input id={`${product.id}-${key(v)}`} type="number" min="0" step="1" inputMode="numeric" placeholder="not counted"
              value={draft[key(v)] ?? v.qty ?? ''} onChange={(e) => setDraft({ ...draft, [key(v)]: e.target.value })} />
          </div>
        ))}
        <button className="btn" disabled={!changed.length}>Save {product.name}</button>
      </form>
    </details>
  );
}
