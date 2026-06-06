import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { formatPrice } from '../utils/formatPrice';
import { formatMoney } from '../data/orderStatuses';
import { useCart } from '../context/CartContext';
import { useSiteData } from '../context/SiteDataContext';
import { findProductBySlug } from '../utils/productSlug';
import QuantityStepper from '../components/QuantityStepper';

const emptyCustomer = {
  name: '',
  phone: '',
  email: '',
  address: '',
  city: '',
};

export default function OrderCheckout() {
  const { products, settings } = useSiteData();
  const { items: cartItems, clearCart } = useCart();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const prefillKey = searchParams.get('product');

  const [lines, setLines] = useState([]);
  const [linesReady, setLinesReady] = useState(false);

  useEffect(() => {
    setLinesReady(false);
  }, [location.key]);

  useEffect(() => {
    if (!products.length || linesReady) return;

    if (cartItems.length > 0) {
      setLines(cartItems.map((i) => ({ productId: i.productId, quantity: i.quantity })));
      setLinesReady(true);
      return;
    }

    const prefill = prefillKey ? findProductBySlug(products, prefillKey) : null;
    setLines([{ productId: (prefill || products[0]).id, quantity: 1 }]);
    setLinesReady(true);
  }, [products, prefillKey, linesReady, cartItems]);

  const [customer, setCustomer] = useState(emptyCustomer);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [placed, setPlaced] = useState(null);

  useEffect(() => {
    if (placed) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [placed]);

  const resolvedLines = useMemo(() => {
    return lines
      .map((line) => {
        const product = products.find((p) => p.id === line.productId);
        if (!product) return null;
        const qty = Math.max(1, Number(line.quantity) || 1);
        return { product, quantity: qty, lineTotal: product.price * qty };
      })
      .filter(Boolean);
  }, [lines, products]);

  const subtotal = resolvedLines.reduce((s, l) => s + l.lineTotal, 0);

  function updateLine(index, patch) {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  function addLine() {
    if (!products.length) return;
    setLines((prev) => [...prev, { productId: products[0].id, quantity: 1 }]);
  }

  function removeLine(index) {
    if (lines.length <= 1) return;
    setLines(lines.filter((_, i) => i !== index));
  }

  function validateCheckout() {
    if (!resolvedLines.length) {
      return 'Add at least one product to your order.';
    }
    if (!customer.name.trim()) {
      return 'Please enter your full name.';
    }
    if (!customer.phone.trim()) {
      return 'Please enter your mobile number.';
    }
    if (!customer.email.trim()) {
      return 'Please enter your email address.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!customer.city.trim()) {
      return 'Please enter your city.';
    }
    if (!customer.address.trim()) {
      return 'Please enter your complete delivery address.';
    }
    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const validationError = validateCheckout();
    if (validationError) {
      setError(validationError);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setLoading(true);
    try {
      const res = await api.postOrder({
        customer,
        notes,
        paymentMethod: 'cod',
        shipping: 0,
        items: lines.map((l) => ({
          productId: l.productId,
          quantity: Number(l.quantity) || 1,
        })),
      });
      setPlaced(res);
      clearCart();
      setCustomer(emptyCustomer);
      setNotes('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (placed) {
    const deliveryEstimate =
      settings.order_delivery_estimate || '3 to 5 business days';
    const customerEmail = placed.order?.customer?.email?.trim();

    return (
      <div className="page order-success-page">
        <header className="page-hero order-success-hero">
          <div className="container">
            <span className="order-success-icon order-success-icon-hero" aria-hidden="true">
              ✓
            </span>
            <span className="eyebrow">Order placed successfully</span>
            <h1>Thank you for your order!</h1>
          </div>
        </header>

        <section className="section order-success-section">
          <div className="container order-success">
            <div className="order-success-card">
              <p className="order-success-lead">
                Dear <strong>{placed.order?.customer?.name || 'customer'}</strong>, your order has
                been received and is being processed.
              </p>

              <dl className="order-success-details">
                <div>
                  <dt>Order number</dt>
                  <dd>{placed.orderNumber}</dd>
                </div>
                <div>
                  <dt>Expected delivery</dt>
                  <dd>{deliveryEstimate}</dd>
                </div>
                <div>
                  <dt>Total</dt>
                  <dd>{formatMoney(placed.order?.total ?? subtotal)}</dd>
                </div>
              </dl>

              <p className="order-success-note">
                Your order will reach you in <strong>{deliveryEstimate}</strong>. We will call you
                on <strong>{placed.order?.customer?.phone}</strong> before delivery. Pay when you
                receive the order.
              </p>

              {customerEmail && placed.emails?.customer?.sent && (
                <p className="order-success-email">
                  A confirmation email has been sent to <strong>{customerEmail}</strong>.
                </p>
              )}
            </div>

            <div className="order-success-actions">
              <Link to="/products" className="btn btn-outline">
                Continue shopping
              </Link>
              <Link to="/" className="btn btn-primary">
                Back to home
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page checkout-page">
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Checkout</span>
          <h1>Place your order</h1>
          <p>Cash on delivery — pay when your order arrives.</p>
        </div>
      </header>

      <section className="section">
        <div className="container checkout-grid">
          <form className="checkout-form" onSubmit={handleSubmit}>
            {error && <div className="checkout-alert">{error}</div>}

            <div className="checkout-block">
              <div className="checkout-block-head">
                <span className="checkout-step">1</span>
                <div>
                  <h2>Your items</h2>
                  <p className="checkout-block-desc">Choose products and quantities for this order.</p>
                </div>
              </div>

              <div className="checkout-items">
                {lines.map((line, index) => (
                  <div key={index} className="checkout-item">
                    <div className="checkout-item-fields">
                      <label className="checkout-field checkout-field-grow">
                        <span className="checkout-field-label">Product</span>
                        <select
                          value={line.productId}
                          onChange={(e) => updateLine(index, { productId: e.target.value })}
                          required
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} — {formatPrice(p.price)}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="checkout-field checkout-field-qty">
                        <span className="checkout-field-label">Quantity</span>
                        <QuantityStepper
                          value={line.quantity}
                          onChange={(qty) => updateLine(index, { quantity: qty })}
                        />
                      </label>
                    </div>
                    {lines.length > 1 && (
                      <button
                        type="button"
                        className="checkout-item-remove"
                        onClick={() => removeLine(index)}
                      >
                        Remove item
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {products.length > 0 && lines.length < 15 && (
                <button type="button" className="btn btn-outline btn-sm checkout-add-line" onClick={addLine}>
                  + Add another product
                </button>
              )}
            </div>

            <div className="checkout-block">
              <div className="checkout-block-head">
                <span className="checkout-step">2</span>
                <div>
                  <h2>Delivery details</h2>
                  <p className="checkout-block-desc">
                    Where should we deliver? Use a number we can reach on WhatsApp or call.
                  </p>
                </div>
              </div>

              <div className="checkout-fields">
                <div className="checkout-field-row">
                  <label className="checkout-field">
                    <span className="checkout-field-label">
                      Full name <em className="checkout-required">*</em>
                    </span>
                    <input
                      type="text"
                      value={customer.name}
                      onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                      placeholder="Ayesha Khan"
                      autoComplete="name"
                      required
                    />
                  </label>
                  <label className="checkout-field">
                    <span className="checkout-field-label">
                      Mobile number <em className="checkout-required">*</em>
                    </span>
                    <input
                      type="tel"
                      value={customer.phone}
                      onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                      placeholder="0300 1234567"
                      autoComplete="tel"
                      inputMode="tel"
                      required
                    />
                  </label>
                </div>

                <div className="checkout-field-row">
                  <label className="checkout-field">
                    <span className="checkout-field-label">
                      Email <em className="checkout-required">*</em>
                    </span>
                    <input
                      type="email"
                      value={customer.email}
                      onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                      placeholder="you@email.com"
                      autoComplete="email"
                      required
                    />
                  </label>
                  <label className="checkout-field">
                    <span className="checkout-field-label">
                      City <em className="checkout-required">*</em>
                    </span>
                    <input
                      type="text"
                      value={customer.city}
                      onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                      placeholder="Karachi"
                      autoComplete="address-level2"
                      required
                    />
                  </label>
                </div>

                <label className="checkout-field checkout-field-full">
                  <span className="checkout-field-label">
                    Complete delivery address <em className="checkout-required">*</em>
                  </span>
                  <textarea
                    rows={3}
                    value={customer.address}
                    onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                    placeholder="House no., street, area, landmark"
                    autoComplete="street-address"
                    required
                  />
                </label>

                <label className="checkout-field checkout-field-full">
                  <span className="checkout-field-label">
                    Delivery notes <span className="checkout-optional">(optional)</span>
                  </span>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Best time to call, gate instructions, etc."
                  />
                </label>
              </div>
            </div>

            <div className="checkout-submit-wrap">
              <button
                type="submit"
                className="btn btn-primary btn-lg checkout-submit"
                disabled={loading || !resolvedLines.length}
              >
                {loading ? 'Placing order…' : `Place order — ${formatMoney(subtotal)}`}
              </button>
              <p className="checkout-submit-note">
                Cash on delivery · Pay when you receive the order
              </p>
            </div>
          </form>

          <aside className="checkout-summary">
            <h2>Order summary</h2>
            <span className="checkout-cod-badge">Cash on delivery</span>
            <ul className="checkout-summary-list">
              {resolvedLines.map(({ product, quantity, lineTotal }) => (
                <li key={product.id}>
                  <span>
                    {product.name}
                    <small> × {quantity}</small>
                  </span>
                  <strong>{formatMoney(lineTotal)}</strong>
                </li>
              ))}
            </ul>
            <div className="checkout-summary-total">
              <span>Total</span>
              <strong>{formatMoney(subtotal)}</strong>
            </div>
            <ul className="checkout-summary-perks">
              <li>Confirmation call before dispatch</li>
              <li>Delivery across Pakistan</li>
            </ul>
          </aside>
        </div>
      </section>
    </div>
  );
}
