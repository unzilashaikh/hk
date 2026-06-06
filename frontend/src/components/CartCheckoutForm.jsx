import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { formatMoney } from '../data/orderStatuses';
import { formatPrice } from '../utils/formatPrice';
import { useCart } from '../context/CartContext';
import { useSiteData } from '../context/SiteDataContext';

const emptyCustomer = {
  name: '',
  phone: '',
  email: '',
  address: '',
  city: '',
};

export default function CartCheckoutForm({ lines, subtotal }) {
  const { settings } = useSiteData();
  const { clearCart } = useCart();
  const [customer, setCustomer] = useState(emptyCustomer);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [placed, setPlaced] = useState(null);

  useEffect(() => {
    if (placed) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [placed]);

  function validateCheckout() {
    if (!lines.length) {
      return 'Add at least one product to your cart.';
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
      return;
    }

    setLoading(true);
    try {
      const res = await api.postOrder({
        customer,
        notes,
        paymentMethod: 'cod',
        shipping: 0,
        items: lines.map(({ product, quantity }) => ({
          productId: product.id,
          quantity: Number(quantity) || 1,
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
    const deliveryEstimate = settings.order_delivery_estimate || '3 to 5 business days';
    const customerEmail = placed.order?.customer?.email?.trim();

    return (
      <div className="cart-checkout-success">
        <span className="order-success-icon" aria-hidden="true">
          ✓
        </span>
        <h2>Thank you for your order!</h2>
        <p>
          Dear <strong>{placed.order?.customer?.name || 'customer'}</strong>, your order has been
          received and is being processed.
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
          We will call you on <strong>{placed.order?.customer?.phone}</strong> before delivery.
          Pay when you receive the order.
        </p>
        {customerEmail && placed.emails?.customer?.sent && (
          <p className="order-success-email">
            A confirmation email has been sent to <strong>{customerEmail}</strong>.
          </p>
        )}
        <div className="cart-checkout-success-actions">
          <Link to="/products" className="btn btn-outline">
            Continue shopping
          </Link>
          <Link to="/" className="btn btn-primary">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="cart-checkout-form checkout-form" onSubmit={handleSubmit}>
      <div className="cart-checkout-head">
        <span className="checkout-step">2</span>
        <div>
          <h2>Delivery details</h2>
          <p className="checkout-block-desc">
            Cash on delivery — complete your details to place the order.
          </p>
        </div>
      </div>

      {error && <div className="checkout-alert">{error}</div>}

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

      <div className="checkout-submit-wrap">
        <button
          type="submit"
          className="btn btn-primary btn-lg checkout-submit"
          disabled={loading || !lines.length}
        >
          {loading ? 'Placing order…' : `Place order — ${formatPrice(subtotal)}`}
        </button>
        <p className="checkout-submit-note">Cash on delivery · Pay when you receive the order</p>
      </div>
    </form>
  );
}
