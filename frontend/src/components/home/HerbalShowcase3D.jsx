import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import heroPedestal from '../../assets/hero.png';
import { formatPrice } from '../../utils/formatPrice';
import { useSiteData } from '../../context/SiteDataContext';
import { buildCategoryShowcase } from '../../utils/siteCatalog';

function ShowcaseCard({ product }) {
  const cardRef = useRef(null);

  function handleMove(e) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--rx', `${-y * 16}deg`);
    el.style.setProperty('--ry', `${x * 18}deg`);
  }

  function handleLeave() {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }

  return (
    <article
      ref={cardRef}
      className="showcase-card"
      style={{ '--accent': product.accent }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div className="showcase-card-inner">
        {product.badge && <span className="showcase-badge">{product.badge}</span>}

        <div className="showcase-stage">
          <div className="showcase-glow" aria-hidden="true" />
          <img src={heroPedestal} alt="" className="showcase-pedestal" aria-hidden="true" />
          <div className="showcase-product-float">
            {product.image ? (
              <img src={product.image} alt={product.name} className="showcase-product-img" loading="lazy" />
            ) : (
              <div className="showcase-product-placeholder" />
            )}
          </div>
        </div>

        <div className="showcase-body">
          <p className="showcase-tagline">{product.tagline}</p>
          <h3>{product.name}</h3>
          <p>{product.description}</p>
          {product.benefits.length > 0 && (
            <ul className="showcase-benefits">
              {product.benefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
          {product.skinTypes?.length > 0 && (
            <ul className="showcase-skin-types">
              {product.skinTypes.map((skin) => (
                <li key={skin}>{skin}</li>
              ))}
            </ul>
          )}
          <div className="showcase-footer">
            {product.price != null && <strong>{formatPrice(product.price)}</strong>}
            <Link to={product.href} className="btn btn-primary btn-sm">
              View details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function HerbalShowcase3D() {
  const { products, categories, loading } = useSiteData();
  const showcaseItems = useMemo(
    () => buildCategoryShowcase(categories, products),
    [categories, products],
  );

  return (
    <section className="section herbal-showcase" id="our-range">
      <div className="container">
        <div className="section-head showcase-head">
          <span className="eyebrow">Our signature range</span>
          <h2>Herbal hair &amp; body care</h2>
          <p>
            Premium herbal hair oil, gentle shampoo, and nourishing soaps — crafted for
            families who want natural results without compromise.
          </p>
        </div>

        {loading ? (
          <p className="empty-state">Loading products…</p>
        ) : showcaseItems.length === 0 ? (
          <p className="empty-state">Products will appear here once added in admin.</p>
        ) : (
          <div className="showcase-grid">
            {showcaseItems.map((item) => (
              <ShowcaseCard key={item.id} product={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
