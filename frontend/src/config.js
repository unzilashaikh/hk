import logo from './assets/logo.jpeg';
import logoBg from './assets/logobg.png';

export const BRAND_NAME = 'HK Herbals';
export const BRAND_TAGLINE = 'Nature\'s wisdom, bottled for you';

export const DEFAULT_PHONE = '03271055360';
export const DEFAULT_EMAIL = 'contact.hkherbal@gmail.com';

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const LOGO_URL = logo;
export const LOGO_BG_URL = logoBg;

/** Primary brand mark — logobg (transparent-friendly) site-wide */
export function logoUrl() {
  return LOGO_BG_URL;
}

export function logoBgUrl() {
  return LOGO_BG_URL;
}

export const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];
