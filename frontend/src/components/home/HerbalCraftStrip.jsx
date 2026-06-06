import { useSiteData } from '../../context/SiteDataContext';

export default function HerbalCraftStrip() {
  const { cinematic } = useSiteData();
  const points = cinematic?.points?.filter(Boolean) || [];

  if (!points.length) return null;

  return (
    <section className="section herbal-craft">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">How we make it</span>
          <h2>From herb to bottle</h2>
        </div>
        <div className="craft-strip">
          {points.map((text, i) => (
            <div key={text} className="craft-step" style={{ '--i': i }}>
              <span className="craft-step-num">{String(i + 1).padStart(2, '0')}</span>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
