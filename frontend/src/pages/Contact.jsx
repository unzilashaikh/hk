import { useState } from 'react';
import { api } from '../api/client';
import { useSettings } from '../context/SettingsContext';
import {
  contactEmail,
  contactPhone,
  emailMailtoHref,
  phoneTelHref,
} from '../utils/contactInfo';

export default function Contact() {
  const settings = useSettings();
  const phone = contactPhone(settings);
  const email = contactEmail(settings);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const form = new FormData(e.target);
    const body = {
      name: form.get('name'),
      phone: form.get('phone'),
      email: form.get('email'),
      message: form.get('message'),
    };
    try {
      await api.postContact(body);
      setSent(true);
      e.target.reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Get in touch</span>
          <h1>Contact us</h1>
          <p>Orders, wholesale inquiries, or product questions — we respond within one business day.</p>
        </div>
      </header>

      <section className="section">
        <div className="container contact-grid">
          <div className="contact-info">
            <div className="contact-card">
              <h3>Phone</h3>
              <a href={phoneTelHref(phone)}>{phone}</a>
            </div>
            <div className="contact-card">
              <h3>Email</h3>
              <a href={emailMailtoHref(email)}>{email}</a>
            </div>
            <div className="contact-card">
              <h3>Location</h3>
              <p>{settings.address}</p>
            </div>
            <div className="contact-card">
              <h3>Hours</h3>
              <p>Mon – Sat: 10:00 AM – 7:00 PM</p>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            {sent ? (
              <div className="form-success" role="status">
                <h3>Thank you!</h3>
                <p>Your message has been recorded. Our team will reach out soon.</p>
                <button type="button" className="btn btn-outline" onClick={() => setSent(false)}>
                  Send another
                </button>
              </div>
            ) : (
              <>
                {error && <p className="contact-form-error">{error}</p>}
                <div className="form-row">
                  <label>
                    Name
                    <input type="text" name="name" required placeholder="Your name" />
                  </label>
                  <label>
                    Phone
                    <input type="tel" name="phone" required placeholder="+92 327 1055360" />
                  </label>
                </div>
                <label>
                  Email
                  <input type="email" name="email" required placeholder="contact.hkherbal@gmail.com" />
                </label>
                <label>
                  Message
                  <textarea name="message" rows={5} required placeholder="Tell us what you need..." />
                </label>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Sending…' : 'Send message'}
                </button>
              </>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
