import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../../api/client';
import OrderSlip from '../../components/OrderSlip';
import { ORDER_STATUSES, formatMoney, formatOrderDate } from '../../data/orderStatuses';
import { getPaymentMethodLabel } from '../../data/paymentMethods';
import AdminPageShell from './AdminPageShell';

export default function OrderDetailAdmin() {
  const { id } = useParams();
  const location = useLocation();
  const slipRef = useRef(null);
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('pending');
  const [adminNotes, setAdminNotes] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.success || '');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await api.adminGetOrder(id);
      setOrder(data);
      setStatus(data.status);
      setAdminNotes(data.adminNotes || '');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function saveStatus(e) {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setError('');
    try {
      const updated = await api.adminUpdateOrder(id, { status, adminNotes });
      setOrder(updated);
      setStatus(updated.status);
      setSuccess('Order updated');
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  function printSlip() {
    window.print();
  }

  if (loading) {
    return (
      <AdminPageShell title="Order details">
        <p className="admin-muted">Loading…</p>
      </AdminPageShell>
    );
  }

  if (!order) {
    return (
      <AdminPageShell title="Order details">
        <div className="admin-alert admin-alert-error">{error || 'Order not found'}</div>
        <Link to="/admin/orders" className="admin-btn admin-btn-ghost">
          ← Back to orders
        </Link>
      </AdminPageShell>
    );
  }

  return (
    <AdminPageShell title={`Order ${order.orderNumber}`}>
      <div className="admin-order-detail-toolbar no-print">
        <Link to="/admin/orders" className="admin-back-link">
          ← All orders
        </Link>
        <div className="admin-actions">
          <button type="button" className="admin-btn admin-btn-primary" onClick={printSlip}>
            Print slip
          </button>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      <div className="admin-order-detail-grid">
        <div className="admin-panel no-print">
          <h2>Manage order</h2>
          <dl className="admin-order-meta">
            <div>
              <dt>Placed</dt>
              <dd>{formatOrderDate(order.createdAt)}</dd>
            </div>
            <div>
              <dt>Updated</dt>
              <dd>{formatOrderDate(order.updatedAt)}</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{formatMoney(order.total)}</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>{order.source === 'admin' ? 'Manual (admin)' : 'Website'}</dd>
            </div>
            <div>
              <dt>Payment</dt>
              <dd>{getPaymentMethodLabel()}</dd>
            </div>
          </dl>

          <form className="admin-form" onSubmit={saveStatus}>
            <label>
              Order status
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                {ORDER_STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Internal notes (not on customer slip)
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Packaging notes, courier ref, etc."
              />
            </label>
            <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </form>

          <section className="admin-order-items-preview">
            <h3>Items</h3>
            <ul>
              {order.items.map((item, i) => (
                <li key={i}>
                  {item.name} × {item.quantity} — {formatMoney(item.lineTotal)}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="admin-panel admin-order-slip-wrap" ref={slipRef}>
          <h2 className="no-print">Order slip (print preview)</h2>
          <OrderSlip order={order} printMode />
        </div>
      </div>
    </AdminPageShell>
  );
}
