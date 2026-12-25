import { Link } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import { COL, money } from '../lib/format.js';
import { allSoldOut, isSoldOut } from '../lib/stock.js';

export const Img = ({ name, alt = '', ...rest }) => <img src={`/img/${name}.webp`} alt={alt} loading="lazy" {...rest} />;
export const Btn = ({ to, kind = '', children }) => <Link className={`btn ${kind}`} to={to}>{children}</Link>;
export const Section = ({ className = '', children }) => (
  <section className={`pad ${className}`}><div className="wrap">{children}</div></section>
);
export function Head({ eyebrow, title, children, level: H = 'h1' }) {
  return (<>
    {eyebrow && <div className="eyebrow">{eyebrow}</div>}
    <H>{title}</H>
    {children && <p>{children}</p>}
  </>);
}
export function Split({ image, alt, flip, className = '', children }) {
  const picture = <div className="frame ph"><Img name={image} alt={alt} /></div>;
  return (
    <section className={`pad ${className}`}><div className="wrap split">
      {flip ? <>{picture}<div>{children}</div></> : <><div>{children}</div>{picture}</>}
    </div></section>
  );
}
export function Hero({ eyebrow, title, text, actions, image, alt, position }) {
  return (
    <div className="hero">
      <div className="txt"><Head eyebrow={eyebrow} title={title}>{text}</Head>{actions && <div className="actions">{actions}</div>}</div>
      <div className="ph"><img src={`/img/${image}.webp`} alt={alt} style={position && { objectPosition: position }} /></div>
    </div>
  );
}
export function Campaign({ title, text, label, to, image, alt }) {
  return (
    <div className="campaign dark">
      <div className="txt"><h2>{title}</h2><p>{text}</p><div className="actions"><Btn to={to} kind="light">{label}</Btn></div></div>
      <div className="ph"><Img name={image} alt={alt} /></div>
    </div>
  );
}
export const Panel = ({ to, image, alt, eyebrow, title, text, more }) => (
  <Link className="panel" to={to}>
    <div className="frame"><Img name={image} alt={alt} /></div>
    {eyebrow && <div className="eyebrow">{eyebrow}</div>}
    <h3>{title}</h3><p>{text}</p>{more && <u>{more}</u>}
  </Link>
);

export function Card({ product: p }) {
  const { addToBag } = useStore();
  return (
    <article className="card">
      <Link className="frame" to={`/product/${p.id}`} tabIndex={-1} aria-hidden="true" style={p.card && { background: p.bg }}>
        {p.card ? <Img name={p.card} className="fit" /> : <><Img name={p.id} /><Img name={p.id + '-1'} /></>}
      </Link>
      <small>{COL[p.col]}</small>
      <h3><Link to={`/product/${p.id}`}>{p.name}</Link></h3>
      <div className="row">
        <span>{p.sizes.length > 1 && 'From '}{money(p.sizes[0][1])}</span>
        {p.shades
          ? <span className="dots" aria-label={`${p.shades.length} shades`}>{p.shades.slice(0, 5).map(([n, c]) => <i key={n} style={{ background: c }} />)}</span>
          : <span className="note">{p.sizes.length > 1 && `${p.sizes.length} sizes`}</span>}
      </div>
      {allSoldOut(p) ? <button className="quick" disabled>Sold out</button> : p.shades?.length > 1
        ? <Link className="quick" style={{ textAlign: 'center', textDecoration: 'none' }} to={`/product/${p.id}`}>Choose shade</Link>
        : <button className="quick" disabled={isSoldOut(p, 0, 0)} onClick={() => addToBag(p, 0, p.shades ? 0 : null)}>{isSoldOut(p, 0, 0) ? 'Sold out' : 'Add to Bag'}</button>}
    </article>
  );
}
export const Grid = ({ products }) => <div className="grid">{products.map((p) => <Card key={p.id} product={p} />)}</div>;

export function Field({ id, label, type = 'text', autoComplete, value, onChange, error }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} type={type} autoComplete={autoComplete} value={value} onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error} aria-describedby={`${id}-e`} />
      <p className="err" id={`${id}-e`}>{error}</p>
    </div>
  );
}
export const NotFound = () => (
  <Section><div className="empty"><h1>That page isn't here.</h1><Btn to="/">Go home</Btn></div></Section>
);
