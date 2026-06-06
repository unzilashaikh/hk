import { Link } from 'react-router-dom';
import { useSettings } from '../../context/SettingsContext';

const TRUST_ITEMS = [
  {
    title: '100% Natural',
    text: 'Pure herbal formulas — no harsh chemicals, just nature\'s best for hair and skin.',
  },
  {
    title: 'Cash on Delivery',
    text: 'Order with confidence and pay only when your package arrives at your door.',
  },
  {
    title: 'Lab tested quality',
    text: 'Every batch is checked so you get safe, effective herbal care you can trust.',
  },
  {
    title: 'Nationwide delivery',
    text: 'We ship across Pakistan — retail and wholesale orders welcome.',
  },
];

export default function HomeTrustBand() {
  const settings = useSettings();
  const delivery = settings.order_delivery_estimate || '3 to 5 business days';

  return (
    <section className="home-trust-band">
      <div className="container">
        <div className="home-trust-head">
          <span className="eyebrow">Why choose us</span>
          <h2>Herbal care you can rely on</h2>
          <p>
            {settings.brand_name} brings together traditional recipes and modern quality
            standards — delivered in {delivery.toLowerCase()}.
          </p>
        </div>

        <div className="features-grid home-trust-grid">
          {TRUST_ITEMS.map((item) => (
            <article key={item.title} className="feature-card home-trust-card">
              <div className="feature-icon" aria-hidden="true" />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>

        <div className="home-trust-actions">
          <Link to="/products" className="btn btn-primary">
            Shop products
          </Link>
          <Link to="/about" className="btn btn-outline">
            Our story
          </Link>
        </div>
      </div>
    </section>
  );
}
