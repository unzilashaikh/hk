import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { logoUrl } from '../config';

export default function Preloader() {
  const settings = useSettings();
  const brand = settings.brand_alt || settings.brand_name;
  const rootRef = useRef(null);
  const [hidden, setHidden] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    if (!rootRef.current) return;

    document.body.classList.add('preloader-active');

    const start = Date.now();
    let minShow = 1600;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) minShow = 300;

    let hideTimer;
    let removeTimer;

    function hidePreloader() {
      const wait = Math.max(0, minShow - (Date.now() - start));
      hideTimer = window.setTimeout(() => {
        setHidden(true);
        document.body.classList.remove('preloader-active');
        removeTimer = window.setTimeout(() => setRemoved(true), 500);
      }, wait);
    }

    if (document.readyState === 'complete') hidePreloader();
    else {
      window.addEventListener('load', hidePreloader);
      const fallback = window.setTimeout(hidePreloader, 5000);
      return () => {
        window.removeEventListener('load', hidePreloader);
        window.clearTimeout(fallback);
        window.clearTimeout(hideTimer);
        window.clearTimeout(removeTimer);
        document.body.classList.remove('preloader-active');
      };
    }

    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(removeTimer);
      document.body.classList.remove('preloader-active');
    };
  }, []);

  if (removed) return null;

  return (
    <div
      ref={rootRef}
      id="preloader"
      className={`preloader${hidden ? ' preloader--hide' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className="preloader-inner">
        <img src={logoUrl()} alt={brand} className="preloader-logo" decoding="async" />
        <p className="preloader-brand">{brand}</p>
        <div className="preloader-bar" aria-hidden="true">
          <span className="preloader-bar-fill" />
        </div>
      </div>
    </div>
  );
}
