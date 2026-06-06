import { Link } from 'react-router-dom';
import { logoBgUrl } from '../config';
import { getCategoryName } from '../data/categoryHelpers';
import { useSettings } from '../context/SettingsContext';
import { useSiteData } from '../context/SiteDataContext';
import {
  contactEmail,
  contactPhone,
  emailMailtoHref,
  phoneTelHref,
} from '../utils/contactInfo';
import { buildSocialLinks, getWhatsAppUrl } from '../utils/socialLinks';
import FooterSocial from './FooterSocial';

const COMPANY_LINKS = [
  { to: '/about', label: 'About us' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
];

const FALLBACK_SHOP_LABELS = ['Herbal soaps', 'Hair shampoo', 'Hair oil'];

function buildShopLinks(categories) {
  const links = [
    { to: '/products', label: 'All products' },
    { to: '/products', label: 'Categories' },
  ];

  const names = (categories || []).map(getCategoryName).filter(Boolean);
  const extras = names.length ? names.slice(0, 3) : FALLBACK_SHOP_LABELS;

  extras.forEach((label) => {
    links.push({ to: '/products', label });
  });

  return links;
}

export default function Footer() {
  const settings = useSettings();
  const { categories } = useSiteData();
  const year = new Date().getFullYear();
  const phone = contactPhone(settings);
  const email = contactEmail(settings);
  const phoneHref = phoneTelHref(phone);
  const emailHref = emailMailtoHref(email);
  const whatsappHref = getWhatsAppUrl(phone);
  const socialLinks = buildSocialLinks(settings);
  const shopLinks = buildShopLinks(categories);

  return (
    <footer className="footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Link to="/" className="footer-logo-link">
            <img src={logoBgUrl()} alt={settings.brand_name} className="footer-logo" />
          </Link>
          <p className="footer-tagline">{settings.tagline}</p>
          <p className="footer-about">
            Herbal oils, shampoos &amp; soaps — pure ingredients, honest labels, made with care.
          </p>
          <FooterSocial links={socialLinks} />
        </div>

        <div className="footer-col">
          <h4>Shop</h4>
          <ul>
            {shopLinks.map((link) => (
              <li key={link.label}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4>Company</h4>
          <ul>
            {COMPANY_LINKS.map((link) => (
              <li key={link.label}>
                <Link to={link.to}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col footer-touch-col">
          <h4>Contact</h4>
          <ul className="footer-touch-list">
            <li>
              <a href={phoneHref} className="footer-touch-link">
                {phone}
              </a>
            </li>
            <li>
              <a href={emailHref} className="footer-touch-link">
                {email}
              </a>
            </li>
            <li>
              <a
                href={whatsappHref}
                className="footer-touch-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
            </li>
            <li>
              <span className="footer-touch-meta">Mon – Sat, 9am – 6pm</span>
            </li>
            <li>
              <span className="footer-touch-meta">Karachi, Pakistan</span>
            </li>
          </ul>
          <Link to="/contact" className="footer-contact-btn">
            Get in touch
          </Link>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p className="footer-copy">
            &copy; {year} {settings.brand_name}. All rights reserved.
          </p>
          <p className="footer-brand-mark">{settings.brand_name}</p>
        </div>
      </div>
    </footer>
  );
}
