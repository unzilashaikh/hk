import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../context/SiteDataContext';
import logoBg from '../assets/logobg.png';

export default function Gallery() {
  const { gallery, loading } = useSiteData();
  const [filter, setFilter] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const categories = useMemo(() => {
    const cats = [...new Set(gallery.map((item) => item.category))];
    return [{ id: 'All', label: 'All' }, ...cats.map((c) => ({ id: c, label: c }))];
  }, [gallery]);

  function getCount(catId) {
    if (catId === 'All') return gallery.length;
    return gallery.filter((item) => item.category === catId).length;
  }

  const filtered =
    filter === 'All' ? gallery : gallery.filter((item) => item.category === filter);

  const lightboxItem = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const goPrev = useCallback(() => {
    setLightboxIndex((i) => (i === null || i <= 0 ? filtered.length - 1 : i - 1));
  }, [filtered.length]);

  const goNext = useCallback(() => {
    setLightboxIndex((i) => (i === null || i >= filtered.length - 1 ? 0 : i + 1));
  }, [filtered.length]);

  useEffect(() => {
    if (lightboxIndex === null) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';

    function onKey(e) {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    }
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIndex, closeLightbox, goPrev, goNext]);

  useEffect(() => {
    setLightboxIndex(null);
  }, [filter]);

  return (
    <div className="page gallery-page">
      <header className="gallery-hero">
        <div className="container gallery-hero-grid">
          <div className="gallery-hero-text">
            <span className="eyebrow">Visual tour</span>
            <h1>Gallery</h1>
            <p>
              Herbal hair oil, gentle shampoo, nourishing soaps, fresh ingredients, and our
              brand — see what makes HK Herbals different.
            </p>
            <div className="gallery-hero-actions">
              <Link to="/products" className="btn btn-primary">
                View products
              </Link>
              <Link to="/contact" className="btn btn-ghost">
                Order now
              </Link>
            </div>
          </div>
          <div className="gallery-hero-visual hero-visual">
            <img
              src={logoBg}
              alt="HK Herbals"
              className="hero-logo-bg gallery-hero-logo"
              decoding="async"
            />
          </div>
        </div>
      </header>

      <section className="section gallery-section">
        <div className="container">
          <div className="gallery-toolbar">
            <div className="filter-bar" role="tablist" aria-label="Gallery categories">
              {categories.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={filter === id}
                  className={`filter-chip${filter === id ? ' active' : ''}`}
                  onClick={() => setFilter(id)}
                >
                  {label}
                  <span className="filter-count">{getCount(id)}</span>
                </button>
              ))}
            </div>
            <p className="gallery-result-count">
              Showing <strong>{filtered.length}</strong> {filtered.length === 1 ? 'image' : 'images'}
            </p>
          </div>

          {loading ? (
            <p className="empty-state">Loading gallery…</p>
          ) : filtered.length > 0 ? (
            <div className="gallery-masonry">
              {filtered.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={`gallery-item gallery-item--${item.size || 'normal'}`}
                  onClick={() => setLightboxIndex(index)}
                >
                  <img src={item.image} alt={item.title} loading="lazy" />
                  <span className="gallery-item-overlay">
                    <strong>{item.title}</strong>
                    <em>{item.category}</em>
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="gallery-empty">
              <img src={logoBg} alt="HK Herbals" className="hero-logo-bg gallery-empty-logo" />
              <p className="empty-state">No images in this category yet.</p>
              <p className="gallery-empty-hint">New photos will appear here once added in admin.</p>
            </div>
          )}

          <div className="gallery-cta">
            <h3>Like what you see?</h3>
            <p>Order herbal hair oil, shampoo, or soaps — retail and wholesale available.</p>
            <div className="gallery-cta-actions">
              <Link to="/contact" className="btn btn-primary">
                Contact us
              </Link>
              <Link to="/" className="btn btn-outline">
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </section>

      {lightboxItem && (
        <div
          className="gallery-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={closeLightbox}
        >
          <button
            type="button"
            className="gallery-lightbox-close"
            aria-label="Close"
            onClick={closeLightbox}
          >
            ×
          </button>
          <button
            type="button"
            className="gallery-lightbox-nav gallery-lightbox-nav--prev"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="gallery-lightbox-nav gallery-lightbox-nav--next"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
          >
            ›
          </button>
          <figure
            className="gallery-lightbox-inner"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={lightboxItem.image} alt={lightboxItem.title} />
            <figcaption>
              <strong>{lightboxItem.title}</strong>
              <span className="gallery-lightbox-cat">{lightboxItem.category}</span>
              {lightboxItem.caption && <p>{lightboxItem.caption}</p>}
              <span className="gallery-lightbox-counter">
                {lightboxIndex + 1} / {filtered.length}
              </span>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
