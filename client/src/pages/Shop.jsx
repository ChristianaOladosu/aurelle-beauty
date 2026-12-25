import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import { Btn, Grid, Head, Section } from '../components/ui.jsx';

const blank = { type: '', price: '', shade: '', sort: 'featured' };

export default function Shop() {
  const { products, featured } = useStore();
  const [params, setParams] = useSearchParams();
  const col = params.get('collection') || '';
  const [f, setF] = useState(blank);
  const set = (key) => (e) => setF({ ...f, [key]: e.target.value });

  const inCollection = products.filter((p) => !col || p.col === col);
  const types = [...new Set(inCollection.map((p) => p.type))];
  const shades = [...new Set(products.filter((p) => p.col === 'colour').flatMap((p) => (p.id.startsWith('lip') ? p.shades.map((s) => s[0]) : [])))];
  const [low, high] = f.price ? f.price.split('-').map(Number) : [0, Infinity];
  const rank = (p) => (featured.includes(p.id) ? 1 : 0);
  const list = inCollection
    .filter((p) => (!f.type || p.type === f.type) && (!f.shade || p.shades?.some((s) => s[0] === f.shade)) && p.sizes[0][1] >= low && p.sizes[0][1] < high)
    .sort((a, b) => f.sort === 'low' ? a.sizes[0][1] - b.sizes[0][1] : f.sort === 'high' ? b.sizes[0][1] - a.sizes[0][1]
      : f.sort === 'new' ? b.order - a.order : rank(b) - rank(a) || a.order - b.order);

  const select = (key, label, options) => (
    <label htmlFor={`f-${key}`}>{label}
      <select id={`f-${key}`} value={f[key]} onChange={set(key)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
    </label>
  );

  return (<>
    <Section>
      <Head eyebrow="Shop" title="THE AURELLE COLLECTION.">Skin, colour and fragrance in one place. Choose what feels like you.</Head>
      <div className="tabs" role="group" aria-label="Collection">
        {[['', 'All Products'], ['skin', 'Skin'], ['colour', 'Colour'], ['fragrance', 'Fragrance']].map(([v, t]) => (
          <button key={v} className="chip" aria-pressed={col === v} onClick={() => { setParams(v ? { collection: v } : {}); setF({ ...f, type: '' }); }}>{t}</button>
        ))}
      </div>
      <img className="full" src="/img/colour-range.webp" alt="The AURELLE makeup range on stone blocks" style={{ marginBottom: 24 }} />
      <div className="filters">
        {select('type', 'Product type', [['', 'All types'], ...types.map((t) => [t, t])])}
        {select('price', 'Price', [['', 'Any price'], ['0-10000', 'Under ₦10,000'], ['10000-20000', '₦10,000 to ₦19,999'], ['20000-999999', '₦20,000 and up']])}
        {select('shade', 'Lip shade', [['', 'Any shade'], ...shades.map((s) => [s, s])])}
        {select('sort', 'Sort by', [['featured', 'Featured'], ['new', 'Newest'], ['low', 'Price: low to high'], ['high', 'Price: high to low']])}
      </div>
      <p className="note" role="status">{list.length} product{list.length === 1 ? '' : 's'}</p>
      {list.length ? <Grid products={list} />
        : <div className="empty"><h3>Nothing matches those filters</h3><button className="btn ghost" onClick={() => setF(blank)}>Clear filters</button></div>}
    </Section>
    <section className="pad dark center"><div className="wrap"><h2>BE BOLD. BE BEAUTIFUL. BE YOU.</h2><div className="actions"><Btn to="/match" kind="light">Find Your Match</Btn></div></div></section>
  </>);
}
