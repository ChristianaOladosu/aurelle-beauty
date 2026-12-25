import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../lib/store.jsx';
import { money } from '../lib/format.js';
import { isSoldOut } from '../lib/stock.js';
import { Btn, Img } from './ui.jsx';

export function Lines({ edit = true }) {
  const { lines, changeQty, removeLine } = useStore();
  return lines.map(({ key, product: p, size, shade, variant, price, qty }) => (
    <div className="line-item" key={key}>
      <Img name={p.card || p.id} alt={p.name} className={p.card ? 'fit' : undefined} />
      <div>
        <p><b>{p.name}</b></p>
        <p className="note">{variant} {money(price)} each</p>
        {isSoldOut(p, size, shade) && <p className="err">Sold out. Please remove it.</p>}
        {edit ? <>
          <span className="qty">
            <button type="button" aria-label={`Decrease ${p.name}`} onClick={() => changeQty(key, -1)}>−</button>
            <span>{qty}</span>
            <button type="button" aria-label={`Increase ${p.name}`} onClick={() => changeQty(key, 1)}>+</button>
          </span>{' '}
          <button type="button" className="link note" onClick={() => removeLine(key)}>Remove</button>
        </> : <p className="note">Quantity {qty}</p>}
      </div>
      <p>{money(price * qty)}</p>
    </div>
  ));
}

export const EmptyBag = () => (
  <div className="empty"><h3>Your bag is empty</h3><p>Find something that feels like you.</p><Btn to="/shop">Continue Shopping</Btn></div>
);

export function Drawer() {
  const { bagOpen, setBagOpen, count, subtotal } = useStore();
  const ref = useRef();
  useEffect(() => {
    if (!bagOpen) return;
    const previous = document.activeElement;
    ref.current.querySelector('button')?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') return setBagOpen(false);
      if (e.key !== 'Tab') return;
      const items = [...ref.current.querySelectorAll('button,a')];
      const first = items[0], last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    addEventListener('keydown', onKey);
    return () => { removeEventListener('keydown', onKey); previous?.focus?.(); };
  }, [bagOpen, setBagOpen]);

  if (!bagOpen) return null;
  const close = () => setBagOpen(false);
  return (<>
    <div id="scrim" onClick={close} />
    <aside id="drawer" role="dialog" aria-modal="true" aria-label="Shopping bag" ref={ref}>
      <div className="sum"><h3>Your bag ({count})</h3><button className="link" onClick={close}>Close</button></div>
      {count ? <>
        <Lines />
        <div className="sum total"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <div className="actions" style={{ flexDirection: 'column' }} onClick={(e) => e.target.closest('a') && close()}>
          <Link className="btn" to="/checkout">Checkout</Link>
          <Link className="btn ghost" to="/bag">View bag</Link>
          <button className="link" onClick={close}>Continue Shopping</button>
        </div>
      </> : <div onClick={(e) => e.target.closest('a') && close()}><EmptyBag /></div>}
    </aside>
  </>);
}
