import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import { COL, money } from '../lib/format.js';
import { isSoldOut } from '../lib/stock.js';
import { Grid, Head, Img, NotFound, Section } from '../components/ui.jsx';

export default function Product() {
  const { id } = useParams();
  const { by } = useStore();
  const product = by(id);
  return product ? <Detail key={id} p={product} /> : <NotFound />;
}

const Acc = ({ title, open, children }) => <details open={open}><summary>{title}</summary><p>{children}</p></details>;

function Detail({ p }) {
  const { products, addToBag } = useStore();
  const [image, setImage] = useState(0);
  const [size, setSize] = useState(0);
  const [shade, setShade] = useState(p.shades?.length === 1 ? 0 : null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');
  const price = p.sizes[size][1];
  // With several shades, we only know once one is chosen (or when every shade is gone).
  const soldOut = p.shades && shade === null ? p.shades.every((_, i) => isSoldOut(p, size, i)) : isSoldOut(p, size, shade);
  const related = products.filter((x) => x.col === p.col && x.id !== p.id)
    .sort((a, b) => (b.type === p.type) - (a.type === p.type)).slice(0, 4);

  const add = () => {
    if (p.shades && shade === null) {
      setError('Choose a shade first.');
      return document.querySelector('.sw')?.focus();
    }
    addToBag(p, size, p.shades ? shade : null, qty);
  };

  return (<>
    <div className="wrap pdp">
      <div className="gallery">
        <img className={`main${p.gallery[image].endsWith('-full') ? ' wide' : ''}`} src={`/img/${p.gallery[image]}.webp`} alt={`${p.name}, view ${image + 1}`} />
        <div className="thumbs">{p.gallery.map((g, i) => (
          <button key={g} aria-pressed={i === image} aria-label={`View ${i + 1}`} onClick={() => setImage(i)}><Img name={g} /></button>
        ))}</div>
      </div>
      <div>
        <div className="eyebrow"><Link to={`/${p.col}`}>{COL[p.col]}</Link></div>
        <h1>{p.name}</h1>
        <p className="price">{money(price)} <span className="note">sample price</span></p>
        <p>{p.desc}</p>
        {p.shades && <fieldset>
          <legend>Shade: {shade === null ? 'choose one' : p.shades[shade][0]}</legend>
          <div className="opts">{p.shades.map(([n, c], i) => (
            <button key={n} className={`sw${isSoldOut(p, size, i) ? ' out' : ''}`} style={{ background: c }} aria-pressed={i === shade}
              aria-label={isSoldOut(p, size, i) ? `${n}, sold out` : n} title={isSoldOut(p, size, i) ? `${n}, sold out` : n}
              onClick={() => { setShade(i); setError(''); }} />
          ))}</div>
          <p className="note">On-screen swatches are concepts, not matched to real samples.</p>
        </fieldset>}
        {p.sizes.length > 1 && <fieldset><legend>Size</legend><div className="opts">{p.sizes.map(([n], i) => (
          <button key={n} className="chip" aria-pressed={i === size} onClick={() => setSize(i)}>{n}</button>
        ))}</div></fieldset>}
        <fieldset><legend>Quantity</legend><span className="qty">
          <button aria-label="Decrease" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
          <span aria-live="polite">{qty}</span>
          <button aria-label="Increase" onClick={() => setQty(Math.min(10, qty + 1))}>+</button>
        </span></fieldset>
        <button className="btn add" onClick={add} disabled={soldOut}>{soldOut ? 'Sold out' : 'Add to Bag'}</button>
        <p className="err" role="alert">{error}</p>
        <div style={{ marginTop: 28 }}>
          {p.col === 'skin' && <>
            <Acc title="Benefits" open>{p.benefit}</Acc>
            <Acc title="Directions">{p.use}</Acc>
            <Acc title="Ingredients">To be confirmed once the formulation is verified.</Acc>
            <Acc title="Precautions">For external use only. Patch test first and stop if irritation occurs.</Acc>
          </>}
          {p.col === 'colour' && <>
            <Acc title="How to wear it" open>{p.use}</Acc>
            <Acc title="Finish and undertone">To be confirmed against real product samples.</Acc>
            {p.type === 'Complexion' && <Acc title="Shade Finder"><Link to="/shade-finder">Find your shade</Link></Acc>}
          </>}
          {p.col === 'fragrance' && <>
            <Acc title="Scent family" open>{p.family}</Acc>
            <Acc title="Fragrance notes">To be confirmed once the formulation is verified.</Acc>
            <Acc title="How to wear it">{p.use}</Acc>
          </>}
          <Acc title="Delivery and returns">See <Link to="/shipping">Shipping and Delivery</Link> and <Link to="/returns">Returns and Refunds</Link>.</Acc>
        </div>
      </div>
    </div>
    <Section className="tint"><Head title="You may also like" level="h2" /><Grid products={related} /></Section>
    <div className="sticky-add">
      <span><b>{money(price)}</b><br /><span className="note">{p.name}</span></span>
      <button className="btn" onClick={add} disabled={soldOut}>{soldOut ? 'Sold out' : 'Add to Bag'}</button>
    </div>
  </>);
}
