import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { NotFound, Section } from './components/ui.jsx';
import { useStore } from './lib/store.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import { Skin, Colour, Fragrance } from './pages/Collections.jsx';
import Product from './pages/Product.jsx';
import { Story, Philosophy } from './pages/Story.jsx';
import Search from './pages/Search.jsx';
import { BagPage, Checkout, Confirmation } from './pages/Checkout.jsx';
import Match from './match/Match.jsx';
import SkinAnalysis from './match/SkinAnalysis.jsx';
import ShadeFinder from './match/ShadeFinder.jsx';
import { AuthPage, Overview, Profile, Addresses, Orders, OrderPage, Preferences } from './pages/Account.jsx';
import Care from './pages/Care.jsx';
import { AdminOrders, AdminStock } from './pages/Admin.jsx';
import * as care from './content/care.js';

const careRoutes = ['contact', 'faqs', 'shipping', 'returns', 'privacy', 'terms'];

export default function App() {
  const { status, reload } = useStore();
  if (status !== 'ready') {
    return (
      <Layout><Section><div className="empty">
        {status === 'loading' ? <h3>Loading the store…</h3>
          : <><h3>We could not load the store.</h3><button className="btn" onClick={reload}>Try again</button></>}
      </div></Section></Layout>
    );
  }
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/skin" element={<Skin />} />
        <Route path="/colour" element={<Colour />} />
        <Route path="/fragrance" element={<Fragrance />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/story" element={<Story />} />
        <Route path="/philosophy" element={<Philosophy />} />
        <Route path="/search" element={<Search />} />
        <Route path="/bag" element={<BagPage />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmation" element={<Confirmation />} />
        <Route path="/match" element={<Match />} />
        <Route path="/skin-analysis" element={<SkinAnalysis />} />
        <Route path="/shade-finder" element={<ShadeFinder />} />
        <Route path="/sign-in" element={<AuthPage key="in" />} />
        <Route path="/register" element={<AuthPage key="up" register />} />
        <Route path="/account" element={<Overview />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/addresses" element={<Addresses />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:number" element={<OrderPage />} />
        <Route path="/preferences" element={<Preferences />} />
        <Route path="/admin" element={<AdminOrders />} />
        <Route path="/admin/stock" element={<AdminStock />} />
        {careRoutes.map((name) => <Route key={name} path={`/${name}`} element={<Care page={care[name]} />} />)}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
