import { useMemo } from 'react';
import { getCategoryName } from '../../data/categoryHelpers';
import { useSiteData } from '../../context/SiteDataContext';

export default function HerbalMarquee() {
  const { products, categories } = useSiteData();

  const labels = useMemo(() => {
    const fromCats = (categories || []).map((c) => getCategoryName(c)).filter(Boolean);
    const fromProducts = (products || []).map((p) => p.name).filter(Boolean);
    return [...new Set([...fromCats, ...fromProducts])];
  }, [products, categories]);

  if (!labels.length) return null;

  const track = [...labels, ...labels];

  return (
    <div className="herbal-marquee" aria-hidden="true">
      <div className="herbal-marquee-track">
        {track.map((label, i) => (
          <span key={`${label}-${i}`}>{label}</span>
        ))}
      </div>
    </div>
  );
}
