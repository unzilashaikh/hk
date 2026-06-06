import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SettingsProvider } from './context/SettingsContext';
import { CartProvider } from './context/CartContext';
import Preloader from './components/Preloader';
import TopBar from './components/TopBar';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ServiceHighlights from './components/ServiceHighlights';
import WhatsAppFloat from './components/WhatsAppFloat';
import PurchasePopup from './components/PurchasePopup';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import About from './pages/About';
import Contact from './pages/Contact';
import Cart from './pages/Cart';
import Gallery from './pages/Gallery';
import AdminRoutes from './admin/AdminRoutes';
import ScrollToTop from './components/ScrollToTop';

function PublicSite() {
  return (
    <>
      <Preloader />
      <TopBar />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order" element={<Navigate to="/cart" replace />} />
        </Routes>
      </main>
      <ServiceHighlights />
      <Footer />
      <PurchasePopup />
      <WhatsAppFloat />
    </>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/admin/*" element={<AdminRoutes />} />
            <Route path="*" element={<PublicSite />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </SettingsProvider>
  );
}
