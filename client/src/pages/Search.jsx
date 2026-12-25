import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import { COL } from '../lib/format.js';
import { Grid, Head, Section } from '../components/ui.jsx';

const ideas = ['serum', 'lipstick', 'sunscreen', 'fragrance'];

export default function Search() {
  const { products, featured, by, recent, setRecent } = useStore();
  const [query, setQuery] = useState('');
  const [col, setCol] = useState('');
  const q = query.trim().toLowerCase();
  const found = products.filter((p) => (!col || p.col === col) && (!q || `${p.name} ${p.type} ${p.col} ${p.desc}`.toLowerCase().includes(q)));
  const save = (e) => {
    e.preventDefault();
    if (q) setRecent([query.trim(), ...recent.filter((r) => r !== query.trim())].slice(0, 4));
  };
  return (
    <Section>
      <Head title="Search" />
      <form onSubmit={save} role="search">
        <label htmlFor="q" className="note">Search products</label>
        <input id="q" type="search" autoComplete="off" placeholder="What are you looking for?" value={query} onChange={(e) => setQuery(e.target.value)} />
      </form>
      <div className="tabs" style={{ marginTop: 14 }}>
        {[...ideas, ...recent.filter((r) => !ideas.includes(r))].map((t) => <button key={t} className="chip" onClick={() => setQuery(t)}>{t}</button>)}
      </div>
      <div className="tabs" role="group" aria-label="Collection">
        {['', 'skin', 'colour', 'fragrance'].map((c) => <button key={c} className="chip" aria-pressed={col === c} onClick={() => setCol(c)}>{c ? COL[c] : 'All collections'}</button>)}
      </div>
      {!q && !col ? <><h3>Product suggestions</h3><Grid products={featured.slice(0, 4).map(by)} /></>
        : found.length ? <><p className="note" role="status">{found.length} result{found.length === 1 ? '' : 's'}</p><Grid products={found} /></>
        : <div className="empty"><h3>No results for “{query}”</h3><p>Try “serum”, “lip” or “amber”, or <Link to="/shop">browse everything</Link>.</p></div>}
    </Section>
  );
}
