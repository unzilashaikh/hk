import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import HerbalShowcase3D from '../components/home/HerbalShowcase3D';
import SoapVariants from '../components/home/SoapVariants';
import HerbalCinematic from '../components/home/HerbalCinematic';
import HerbalMarquee from '../components/home/HerbalMarquee';
import HomeTrustBand from '../components/home/HomeTrustBand';
import { useSettings } from '../context/SettingsContext';
import { useSiteData } from '../context/SiteDataContext';
import { productPath } from '../utils/productSlug';
import logoBg from '../assets/logobg.png';

export default function Home() {
  const settings = useSettings();
  const { products, categories } = useSiteData();
  const featuredProducts = products.slice(0, 3);
  const topProduct = products[0];

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="eyebrow">Welcome to {settings.brand_name}</span>
            <h1>
              Herbal hair oil, shampoo &amp; soaps for <em>natural beauty</em>
            </h1>
            <p>
              {settings.tagline}. Nourish your hair and skin with our signature herbal range —
              no harsh chemicals, just nature&apos;s best.
            </p>
            <div className="hero-actions">
              <a href="#our-range" className="btn btn-primary">
                Explore range
              </a>
              <Link to="/contact" className="btn btn-ghost">
                Order now
              </Link>
            </div>
            {(categories.length > 0 || products.length > 0) && (
              <ul className="hero-stats">
                {categories.length > 0 && (
                  <li>
                    <strong>{categories.length}</strong>
                    <span>{categories.length === 1 ? 'Product line' : 'Product lines'}</span>
                  </li>
                )}
                {products.length > 0 && (
                  <li>
                    <strong>{products.length}</strong>
                    <span>{products.length === 1 ? 'Product' : 'Products'}</span>
                  </li>
                )}
              </ul>
            )}
          </div>
          <div className="hero-visual">
            <img
              src={logoBg}
              alt={settings.brand_name}
              className="hero-logo-bg"
              decoding="async"
            />
            {topProduct && (
              <div className="hero-card">
                <p className="hero-card-label">{topProduct.badge || 'Featured'}</p>
                <h3>{topProduct.name}</h3>
                <p>{topProduct.category}</p>
                <Link to={productPath(topProduct)} className="btn btn-primary btn-sm">
                  View product
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <HerbalMarquee />

      <HerbalShowcase3D />

      <SoapVariants />

      <HerbalCinematic />

      <section className="section products-preview">
        <div className="container">
          <div className="section-head row">
            <div>
              <span className="eyebrow">Shop</span>
              <h2>Our herbal collection</h2>
            </div>
            <div className="section-head-actions">
              <Link to="/gallery" className="btn btn-ghost">Gallery</Link>
              <Link to="/products" className="btn btn-outline">View all products</Link>
            </div>
          </div>
          {featuredProducts.length === 0 ? (
            <p className="empty-state">Products will appear here once added in admin.</p>
          ) : (
            <div className="products-grid">
              {featuredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
          {products.length > 3 && (
            <div className="products-grid products-grid-more">
              {products.slice(3, 6).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="cta-banner">
        <div className="container cta-inner">
          <h2>Ready for healthier hair &amp; skin?</h2>
          <p>Order herbal hair oil, shampoo, or soaps — wholesale and retail welcome.</p>
          <Link to="/contact" className="btn btn-light">Contact us</Link>
        </div>
      </section>

      <HomeTrustBand />
    </>
  );
}
