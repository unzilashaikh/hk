import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../../context/SiteDataContext';
import { resolveCinematicSlides } from '../../utils/cinematicSlides';
import { getProductSlug } from '../../utils/productSlug';

export default function HerbalCinematic() {
  const { products, categories, cinematic } = useSiteData();
  const copy = cinematic || {};

  const slides = useMemo(
    () => resolveCinematicSlides(cinematic, products, categories),
    [cinematic, products, categories],
  );

  const [active, setActive] = useState(0);
  const [videoOk, setVideoOk] = useState(true);
  const videoRef = useRef(null);

  const current = slides[active] || slides[0];

  const videoSrc = useMemo(() => {
    if (!current) return copy.fallbackVideo || '';
    if (current.video) return current.video;
    return copy.fallbackVideo || '';
  }, [current, copy.fallbackVideo]);

  useEffect(() => {
    if (slides.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActive((i) => (i + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    if (active >= slides.length) setActive(0);
  }, [active, slides.length]);

  useEffect(() => {
    if (!current) return undefined;
    const video = videoRef.current;
    if (!video) return undefined;

    setVideoOk(true);
    video.src = videoSrc;
    video.load();
    const playPromise = video.play();
    if (playPromise) playPromise.catch(() => setVideoOk(false));
    return undefined;
  }, [videoSrc, current?.id]);

  if (!slides.length) return null;

  function handleVideoError() {
    const video = videoRef.current;
    if (!video) return;

    const fallback = copy.fallbackVideo || '';
    if (fallback && video.src !== fallback) {
      video.src = fallback;
      video.load();
      video.play().catch(() => setVideoOk(false));
      return;
    }
    setVideoOk(false);
  }

  const points = copy.points?.length ? copy.points : [];

  return (
    <section className="herbal-cinematic">
      <div className="herbal-cinematic-bg" aria-hidden="true">
        <img
          src={current.image}
          alt=""
          className={`herbal-cinematic-poster${videoOk ? '' : ' is-visible'}`}
        />
        <video
          ref={videoRef}
          className={`herbal-cinematic-video${videoOk ? '' : ' is-hidden'}`}
          autoPlay
          muted
          loop
          playsInline
          poster={current.image}
          onError={handleVideoError}
        />
        <div className="herbal-cinematic-overlay" />
      </div>

      <div className="container herbal-cinematic-grid">
        <div className="herbal-cinematic-content">
          {copy.eyebrow && <span className="eyebrow eyebrow-light">{copy.eyebrow}</span>}
          {copy.title && <h2>{copy.title}</h2>}
          {copy.description && <p>{copy.description}</p>}
          {points.length > 0 && (
            <ul className="herbal-cinematic-points">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          )}
          {(copy.buttonText || current.href) && (
            <Link to={current.href || '/products'} className="btn btn-light">
              {copy.buttonText || 'View product'}
            </Link>
          )}
        </div>

        <div className="herbal-cinematic-slides">
          {slides.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className={`herbal-slide${index === active ? ' is-active' : ''}`}
              onClick={() => setActive(index)}
              aria-label={`View ${item.name}`}
            >
              <img src={item.image} alt={item.name} />
            </button>
          ))}
          <div className="herbal-slide-featured">
            <img src={current.image} alt={current.name} key={current.id} />
            <div className="herbal-slide-featured-text">
              <h3>{current.name}</h3>
              <p>{current.description}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
