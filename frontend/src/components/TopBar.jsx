import { useSettings } from '../context/SettingsContext';
import { contactPhone } from '../utils/contactInfo';

function buildMessage(settings) {
  if (settings.top_bar?.trim()) {
    return settings.top_bar.trim();
  }

  const parts = ['100% Natural Herbal Products', 'Cash on Delivery'];
  const phone = contactPhone(settings);
  if (phone) {
    parts.push(`Helpline ${phone}`);
  }
  return parts.join(' | ');
}

export default function TopBar() {
  const settings = useSettings();
  const message = buildMessage(settings);

  if (!message) return null;

  return (
    <div className="top-bar" role="region" aria-label="Announcement">
      <div className="container top-bar-inner">
        <p className="top-bar-text">{message}</p>
      </div>
    </div>
  );
}
