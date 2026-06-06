import { useSettings } from '../context/SettingsContext';
import logoBg from '../assets/logobg.png';

const values = [
  { title: 'Purity first', text: 'We never compromise on ingredient quality or transparent labeling.' },
  { title: 'Traditional roots', text: 'Our recipes honor Ayurvedic and herbal traditions passed down for generations.' },
  { title: 'Modern standards', text: 'Every product meets contemporary safety and manufacturing benchmarks.' },
];

export default function About() {
  const settings = useSettings();

  return (
    <div className="page">
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">About us</span>
          <h1>The story behind {settings.brand_name}</h1>
          <p>Bridging ancient herbal wisdom with the wellness needs of today.</p>
        </div>
      </header>

      <section className="section">
        <div className="container about-grid">
          <div className="about-visual">
            <img
              src={logoBg}
              alt={settings.brand_name}
              className="about-story-logo"
              decoding="async"
            />
          </div>
          <div className="about-text">
            <h2>Our story</h2>
            <p>
              {settings.brand_name} began with a simple belief: everyone deserves access to honest,
              effective herbal care. From small-batch extracts to daily wellness blends, we work
              directly with growers and certified labs to deliver products you can rely on.
            </p>
            <p>
              Whether you are new to herbal supplements or a long-time advocate of natural health,
              our team is here to guide you toward the right formulas for your goals.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-head">
            <h2>Our values</h2>
          </div>
          <div className="features-grid">
            {values.map((v) => (
              <div key={v.title} className="feature-card">
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
