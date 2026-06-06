import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useSiteData } from '../context/SiteDataContext';
import { mediaUrl } from '../utils/mediaUrl';
import { getProductThumb } from '../utils/productImages';
import { productPath } from '../utils/productSlug';

const DISMISS_KEY = 'hkherb_purchase_popup_dismissed';
const SAMPLE_NAMES = ['Ayesha', 'Eman', 'Fatima', 'Zainab', 'Hira', 'Sana', 'Maria', 'Amna'];
const SAMPLE_CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Pakistan'];

function formatRelativeTime(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diff / 60000));

  if (mins < 60) {
    return mins === 1 ? '1 minute ago' : `${mins} minutes ago`;
  }

  const hours = Math.floor(mins / 60);
  if (hours < 24) {
    return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
  }

  return 'Recently';
}

function buildFallbackNotifications(products) {
  return (products || []).slice(0, 10).map((product, index) => ({
    id: `demo-${product.id}`,
    name: SAMPLE_NAMES[index % SAMPLE_NAMES.length],
    location: SAMPLE_CITIES[index % SAMPLE_CITIES.length],
    productName: product.name,
    productImage: getProductThumb(product),
    productSlug: product.slug || product.id,
    purchasedAt: new Date(Date.now() - (index + 1) * 4 * 60000).toISOString(),
  }));
}

export default function PurchasePopup() {
  const { products } = useSiteData();
  const [notifications, setNotifications] = useState([]);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem(DISMISS_KEY) === '1',
  );

  const loadNotifications = useCallback(async () => {
    try {
      const list = await api.getRecentPurchases();
      if (Array.isArray(list) && list.length) {
        setNotifications(list);
        return;
      }
    } catch {
      /* fallback below */
    }
    setNotifications(buildFallbackNotifications(products));
  }, [products]);

  useEffect(() => {
    if (dismissed) return;
    loadNotifications();
  }, [dismissed, loadNotifications]);

  const active = useMemo(() => {
    if (!notifications.length) return null;
    return notifications[index % notifications.length];
  }, [notifications, index]);

  useEffect(() => {
    if (dismissed || !notifications.length) return undefined;

    let showTimer;
    let hideTimer;
    let cycleTimer;

    const runCycle = () => {
      setVisible(true);
      hideTimer = window.setTimeout(() => setVisible(false), 6500);
    };

    showTimer = window.setTimeout(runCycle, 3500);
    cycleTimer = window.setInterval(() => {
      setIndex((current) => (current + 1) % notifications.length);
      runCycle();
    }, 11000);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
      window.clearInterval(cycleTimer);
    };
  }, [dismissed, notifications.length]);

  function dismiss() {
    sessionStorage.setItem(DISMISS_KEY, '1');
    setDismissed(true);
    setVisible(false);
  }

  if (dismissed || !active) return null;

  const productLink = active.productSlug ? productPath({ slug: active.productSlug }) : '/products';
  const imageSrc = mediaUrl(active.productImage);

  return (
    <div
      className={`purchase-popup${visible ? ' is-visible' : ''}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <Link to={productLink} className="purchase-popup-card">
        <div className="purchase-popup-image">
          {imageSrc ? (
            <img src={imageSrc} alt={active.productName} loading="lazy" />
          ) : (
            <span className="purchase-popup-image-fallback" aria-hidden="true">
              HK
            </span>
          )}
        </div>
        <div className="purchase-popup-body">
          <p className="purchase-popup-line">
            <strong>{active.name}</strong> from {active.location} purchased
          </p>
          <p className="purchase-popup-product">{active.productName}</p>
          <p className="purchase-popup-time">{formatRelativeTime(active.purchasedAt)}</p>
        </div>
      </Link>
      <button
        type="button"
        className="purchase-popup-close"
        onClick={dismiss}
        aria-label="Close purchase notification"
      >
        ×
      </button>
    </div>
  );
}
