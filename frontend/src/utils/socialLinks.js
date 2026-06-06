import { DEFAULT_PHONE } from '../config';
import { contactEmail, phoneDigits } from './contactInfo';

export function getWhatsAppUrl(phone) {
  const digits = phoneDigits(phone);
  return digits ? `https://wa.me/${digits}` : '#';
}

export function buildSocialLinks(settings) {
  const rawPhone = (settings?.phone || '').trim() || DEFAULT_PHONE;
  const email = contactEmail(settings);
  const whatsappDigits = phoneDigits(rawPhone);

  return [
    {
      id: 'facebook',
      label: 'Facebook',
      href: settings.social_facebook,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: settings.social_instagram,
    },
    {
      id: 'gmail',
      label: 'Gmail',
      href: `mailto:${email}`,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      href: `https://wa.me/${whatsappDigits}`,
    },
  ];
}
