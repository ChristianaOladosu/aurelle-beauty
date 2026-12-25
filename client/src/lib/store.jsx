import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, local } from './api.js';
import { isSoldOut } from './stock.js';

const Store = createContext(null);
export const useStore = () => useContext(Store);

export function StoreProvider({ children }) {
  const [catalogue, setCatalogue] = useState({ products: [], featured: [], status: 'loading' });
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [bag, setBag] = useState(() => local.get('bag', []));
  const [bagOpen, setBagOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [shipping, setShipping] = useState('standard');
  const [recent, setRecent] = useState(() => local.get('recent', []));
  // Quiz answers live here so they survive moving between pages. They are not sent to the server.
  const [skin, setSkin] = useState({ step: 0, a: {} });
  const [shade, setShade] = useState({ step: 0, a: {} });
  const timer = useRef();

  const load = useCallback(() => {
    setCatalogue((c) => ({ ...c, status: 'loading' }));
    api('/products')
      .then((d) => setCatalogue({ ...d, status: 'ready' }))
      .catch(() => setCatalogue((c) => ({ ...c, status: 'error' })));
  }, []);
  useEffect(load, [load]);
  // Updates sold-out information without showing the loading screen.
  const refresh = useCallback(() => api('/products').then((d) => setCatalogue({ ...d, status: 'ready' })).catch(() => {}), []);
  useEffect(() => { api('/auth/me').then((d) => setUser(d.user)).catch(() => setUser(null)); }, []);
  useEffect(() => local.set('bag', bag), [bag]);
  useEffect(() => local.set('recent', recent), [recent]);

  const toast = useCallback((text) => {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(''), 2200);
  }, []);

  const byId = useMemo(() => Object.fromEntries(catalogue.products.map((p) => [p.id, p])), [catalogue.products]);
  const by = useCallback((id) => byId[id], [byId]);

  const addToBag = useCallback((product, size = 0, shadeIndex = null, qty = 1) => {
    if (isSoldOut(product, size, shadeIndex)) {
      toast(`${product.name} is sold out`);
      return false;
    }
    const key = [product.id, size, shadeIndex ?? ''].join('|');
    setBag((current) => current.some((i) => i.key === key)
      ? current.map((i) => (i.key === key ? { ...i, qty: Math.min(10, i.qty + qty) } : i))
      : [...current, { key, id: product.id, size, shade: shadeIndex, qty }]);
    toast(`${product.name} added to your bag`);
    return true;
  }, [toast]);

  const changeQty = (key, delta) =>
    setBag((c) => c.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(10, i.qty + delta)) } : i)));
  const removeLine = (key) => setBag((c) => c.filter((i) => i.key !== key));

  // Names and prices are looked up from the catalogue, so they are never stale.
  const lines = bag.flatMap((i) => {
    const p = byId[i.id];
    if (!p || !p.sizes[i.size]) return [];
    const variant = [p.sizes.length > 1 ? p.sizes[i.size][0] : '', i.shade != null && p.shades ? p.shades[i.shade][0] : '']
      .filter(Boolean).join(', ');
    return [{ ...i, product: p, price: p.sizes[i.size][1], variant }];
  });
  const count = lines.reduce((n, i) => n + i.qty, 0);
  const subtotal = lines.reduce((n, i) => n + i.price * i.qty, 0);

  const value = {
    ...catalogue, reload: load, refresh, by, user, setUser,
    bag, setBag, lines, count, subtotal, addToBag, changeQty, removeLine, bagOpen, setBagOpen,
    message, toast, shipping, setShipping, recent, setRecent, skin, setSkin, shade, setShade,
  };
  return <Store.Provider value={value}>{children}</Store.Provider>;
}
