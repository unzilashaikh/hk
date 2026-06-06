import { isMailConfigured } from './mail.js';
import { isMongoEnabled } from './mongo.js';

export function logStartupChecks() {
  const warnings = [];

  if (isMongoEnabled()) {
    console.log('[startup] MongoDB URL detected — using cloud database.');
  }

  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes('change')) {
    warnings.push('Set a strong JWT_SECRET in backend/.env before production.');
  }
  if ((process.env.ADMIN_PASS || 'admin123') === 'admin123') {
    warnings.push('Change default ADMIN_PASS in backend/.env before production.');
  }
  if (!isMailConfigured()) {
    warnings.push('SMTP not configured — order emails disabled until SMTP_PASS is set.');
  }

  warnings.forEach((msg) => console.warn(`[startup] ${msg}`));
}
