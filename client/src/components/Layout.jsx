import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import { api } from '../lib/api.js';
import { MAIL, TEL } from '../content/care.js';
import { Drawer } from './Bag.jsx';

const icons = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-5 4-7 8-7s7 2 8 7" /></>,
  bag: <><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
  menu: <path d="M3 7h18M3 12h18M3 17h18" />,
};
const Icon = ({ name }) => <svg viewBox="0 0 24 24">{icons[name]}</svg>;

function Newsletter() {
  const [value, setValue] = useState('');
  const [status, setStatus] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api('/newsletter', { method: 'POST', body: { email: value } });
      setStatus('Thanks. You are on the list.');
      setValue('');
    } catch (error) { setStatus(error.message); }
  };
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="nl">Newsletter</label>
      <div className="inline">
        <input id="nl" type="email" placeholder="Email address" value={value} onChange={(e) => setValue(e.target.value)} />
        <button className="btn light">Join</button>
      </div>
      <p className="msg" role="status">{status}</p>
    </form>
  );
}

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const { count, setBagOpen, message } = useStore();
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    setMenu(false);
    setBagOpen(false);
    scrollTo(0, 0);
    document.body.classList.toggle('has-sticky', pathname.startsWith('/product/'));
  }, [pathname, setBagOpen]);

  useEffect(() => {
    const onScroll = () => {
      if (scrollY > 90) document.body.classList.add('scrolled');
      else if (scrollY < 10) document.body.classList.remove('scrolled');
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  const link = (to, text, className) => <NavLink to={to} end className={className}>{text}</NavLink>;
  return (<>
    <a className="skip" href="#main">Skip to content</a>
    <div className="announce">Preview store. Sample prices, no real payments or deliveries.</div>
    <header className="top"><div className="wrap bar">
      <Link to="/" className="brand"><img src="/img/logo.png" alt="AURELLE home" /></Link>
      <nav id="nav" aria-label="Main" className={menu ? 'open' : ''} onClick={() => setMenu(false)}>
        {link('/', 'Home')}{link('/shop', 'Shop')}{link('/skin', 'Skin')}{link('/colour', 'Colour')}
        {link('/fragrance', 'Fragrance', 'only-m')}{link('/match', 'Find Your Match')}{link('/story', 'Our Story')}
        {link('/account', 'Account', 'only-m')}{link('/search', 'Search', 'only-m')}
      </nav>
      <div className="icons">
        <Link className="ic hide-m" to="/search" aria-label="Search"><Icon name="search" /></Link>
        <Link className="ic hide-m" to="/account" aria-label="Account"><Icon name="user" /></Link>
        <button className="ic" aria-label="Shopping bag" onClick={() => setBagOpen(true)}><Icon name="bag" /><b id="count">{count}</b></button>
        <button className="ic only-m" id="menubtn" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name="menu" /></button>
      </div>
    </div></header>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer>
      <div className="wrap foot">
        <div><img src="/img/logo-ivory.png" alt="AURELLE" className="flogo" /><p>Be bold. Be beautiful. Be you.</p></div>
        <div><h2>Explore</h2><Link to="/shop">Shop All</Link><Link to="/skin">Skin</Link><Link to="/colour">Colour</Link><Link to="/fragrance">Fragrance</Link><Link to="/match">Find Your Match</Link></div>
        <div><h2>About</h2><Link to="/story">Our Story</Link><Link to="/philosophy">Our Philosophy</Link></div>
        <div><h2>Customer Care</h2><Link to="/contact">Contact Us</Link><Link to="/faqs">FAQs</Link><Link to="/shipping">Shipping and Delivery</Link><Link to="/returns">Returns and Refunds</Link><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms and Conditions</Link>
          <a href={`mailto:${MAIL}`} style={{ overflowWrap: 'anywhere' }}>{MAIL}</a><a href="tel:+2348067192830">{TEL}</a></div>
        <div><h2>Connect</h2><span>Instagram, coming soon</span><span>TikTok, coming soon</span><Newsletter /></div>
      </div>
      <div className="wrap legal">© 2026 AURELLE</div>
    </footer>
    <Drawer />
    <div id="toast" role="status" className={message ? 'on' : ''}>{message}</div>
  </>);
}
