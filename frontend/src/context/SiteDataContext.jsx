import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';
import { BRAND_NAME, BRAND_TAGLINE } from '../config';

export const EMPTY_CINEMATIC = {
  eyebrow: '',
  title: '',
  description: '',
  points: [],
  buttonText: '',
  fallbackVideo: '',
  slides: [],
};

function minimalSettings() {
  return {
    brand_name: BRAND_NAME,
    brand_alt: 'HERBALS',
    tagline: BRAND_TAGLINE,
    phone: '',
    email: '',
    address: '',
    social_facebook: '',
    social_instagram: '',
    order_delivery_estimate: '3 to 5 business days',
    top_bar: '',
  };
}

const SiteDataContext = createContext(null);

export function SiteDataProvider({ children }) {
  const [settings, setSettings] = useState(minimalSettings);
  const [products, setProducts] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [categories, setCategories] = useState([]);
  const [cinematic, setCinematic] = useState(EMPTY_CINEMATIC);
  const [loading, setLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [s, p, g, c, cin] = await Promise.all([
        api.getSettings(),
        api.getProducts(),
        api.getGallery(),
        api.getCategories(),
        api.getCinematic(),
      ]);
      setSettings({ ...minimalSettings(), ...s });
      setProducts(Array.isArray(p) ? p : []);
      setGallery(Array.isArray(g) ? g : []);
      setCategories(Array.isArray(c) ? c : []);
      setCinematic(
        cin && typeof cin === 'object' ? { ...EMPTY_CINEMATIC, ...cin } : EMPTY_CINEMATIC,
      );
      setApiOnline(true);
    } catch {
      setSettings(minimalSettings());
      setProducts([]);
      setGallery([]);
      setCategories([]);
      setCinematic(EMPTY_CINEMATIC);
      setApiOnline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === 'visible') refresh();
    }
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [refresh]);

  return (
    <SiteDataContext.Provider
      value={{
        settings,
        products,
        gallery,
        categories,
        cinematic,
        loading,
        apiOnline,
        refresh,
        setSettings,
        setProducts,
        setGallery,
        setCategories,
        setCinematic,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used within SiteDataProvider');
  return ctx;
}

export function useSettings() {
  return useSiteData().settings;
}
