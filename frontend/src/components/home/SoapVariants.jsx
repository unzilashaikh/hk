import { Link } from 'react-router-dom';
import ProductCard from '../ProductCard';
import { useSiteData } from '../../context/SiteDataContext';
import { useMemo } from 'react';
import { isSoapCategory } from '../../data/categories';

export default function SoapVariants() {
  const { products } = useSiteData();
  const soaps = products.filter((p) => isSoapCategory(p.category));
  const skinTypes = useMemo(
    () => [...new Set(soaps.map((s) => s.skinType).filter(Boolean))],
    [soaps],
  );

  if (soaps.length === 0) return null;

  return (
    <section className="section section-alt soap-variants">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Herbal soaps</span>
          <h2>A soap for every skin type</h2>
          <p>
            Oily, dry, sensitive, normal, combination, or acne-prone — pick the bar made for your skin.
          </p>
        </div>

        {skinTypes.length > 0 && (
          <ul className="skin-type-pills" aria-label="Available skin types">
            {skinTypes.map((skin) => (
              <li key={skin}>{skin}</li>
            ))}
          </ul>
        )}

        <div className="products-grid">
          {soaps.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <div className="soap-variants-cta">
          <Link to="/products" className="btn btn-outline">
            View all products
          </Link>
        </div>
      </div>
    </section>
  );
}
