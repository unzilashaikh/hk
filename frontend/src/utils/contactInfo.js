import { DEFAULT_EMAIL, DEFAULT_PHONE } from '../config';

export function phoneDigits(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('92')) return digits;
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  return `92${digits}`;
}

export function formatContactPhone(phone) {
  const digits = phoneDigits(phone);
  if (!digits) return '';
  return `+92 ${digits.slice(2)}`;
}

export function contactPhone(settings) {
  const raw = (settings?.phone || '').trim() || DEFAULT_PHONE;
  return formatContactPhone(raw);
}

export function contactEmail(settings) {
  return (settings?.email || '').trim() || DEFAULT_EMAIL;
}

export function phoneTelHref(phone) {
  const digits = phoneDigits(phone);
  return digits ? `tel:+${digits}` : '';
}

export function emailMailtoHref(email) {
  const value = String(email).trim();
  return value ? `mailto:${value}` : '';
}
