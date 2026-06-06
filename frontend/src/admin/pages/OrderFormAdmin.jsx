import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { formatPrice } from '../../utils/formatPrice';
import {
  ORDER_STATUSES,
  formatMoney,
} from '../../data/orderStatuses';
import { useSiteData } from '../../context/SiteDataContext';
import AdminPageShell from './AdminPageShell';

const emptyCustomer = {
  name: '',
  phone: '',
  email: '',
  address: '',
  city: '',
};

export default function OrderFormAdmin() {
  const navigate = useNavigate();
  const { products } = useSiteData();
  const [lines, setLines] = useState([]);

  useEffect(() => {
    if (products.length && lines.length === 0) {
      setLines([{ productId: products[0].id, quantity: 1 }]);
    }
  }, [products, lines.length]);
  const [customer, setCustomer] = useState(emptyCustomer);
  const [notes, setNotes] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [status, setStatus] = useState('confirmed');
  const [shipping, setShipping] = useState('0');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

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
  const shippingNum = Number(shipping) || 0;
  const total = subtotal + shippingNum;

  function updateLine(index, patch) {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  function addLine() {
    if (!products.length) return;
    setLines((prev) => [
      ...prev,
      { productId: products[0].id, quantity: 1 },
    ]);
  }

  function removeLine(index) {
    if (lines.length <= 1) return;
    setLines(lines.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const order = await api.adminCreateOrder({
        customer,
        notes,
        adminNotes,
        status,
        paymentMethod: 'cod',
        shipping: shippingNum,
        items: lines.map((l) => ({
          productId: l.productId,
          quantity: Number(l.quantity) || 1,
        })),
      });
      navigate(`/admin/orders/${order.id}`, {
        state: { success: `Order ${order.orderNumber} created` },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminPageShell title="Add order">
      <p style={{ marginTop: 0, marginBottom: '1rem' }}>
        <Link to="/admin/orders" className="admin-back-link">
          ← Back to orders
        </Link>
      </p>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-panel admin-form-page">
        <p className="admin-panel-desc">
          Record a phone, WhatsApp, or in-person order. It will appear in your orders list with a
          slip you can print.
        </p>

        <form className="admin-form-layout" onSubmit={handleSubmit}>
          <div className="admin-form-main admin-form">
            <h2 className="admin-form-section-title">Customer</h2>
            <div className="admin-form-row">
              <label>
                Full name *
                <input
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  required
                />
              </label>
              <label>
                Phone *
                <input
                  type="tel"
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  required
                />
              </label>
            </div>
            <label>
              Email *
              <input
                type="email"
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                required
              />
            </label>
            <label>
              Address
              <textarea
                rows={2}
                value={customer.address}
                onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                placeholder="Delivery address"
              />
            </label>
            <label>
              City
              <input
                value={customer.city}
                onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                placeholder="Karachi"
              />
            </label>

            <h2 className="admin-form-section-title">Products</h2>
            {lines.map((line, index) => (
              <div key={index} className="admin-order-line">
                <label>
                  Product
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
                <label className="admin-order-line-qty">
                  Qty
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={line.quantity}
                    onChange={(e) => updateLine(index, { quantity: e.target.value })}
                    required
                  />
                </label>
                {lines.length > 1 && (
                  <button
                    type="button"
                    className="admin-btn admin-btn-ghost admin-btn-sm"
                    onClick={() => removeLine(index)}
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            {products.length > 0 && lines.length < 15 && (
              <button type="button" className="admin-btn admin-btn-ghost admin-btn-sm" onClick={addLine}>
                + Add product line
              </button>
            )}

            <label>
              Customer note
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Visible on slip"
              />
            </label>
          </div>

          <aside className="admin-form-aside">
            <h2 className="admin-form-section-title">Order info</h2>
            <label>
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                {ORDER_STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Shipping (Rs.)
              <input
                type="number"
                min={0}
                value={shipping}
                onChange={(e) => setShipping(e.target.value)}
              />
            </label>
            <label>
              Internal note
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Only for admin — not on customer slip"
              />
            </label>

            <div className="admin-order-summary-box">
              <div>
                <span>Subtotal</span>
                <strong>{formatMoney(subtotal)}</strong>
              </div>
              <div>
                <span>Shipping</span>
                <strong>{formatMoney(shippingNum)}</strong>
              </div>
              <div className="admin-order-summary-total">
                <span>Total</span>
                <strong>{formatMoney(total)}</strong>
              </div>
            </div>
          </aside>

          <div className="admin-form-footer">
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving || !resolvedLines.length}>
              {saving ? 'Saving…' : 'Create order'}
            </button>
            <Link to="/admin/orders" className="admin-btn admin-btn-ghost">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </AdminPageShell>
  );
}
