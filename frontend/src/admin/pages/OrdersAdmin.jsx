import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../../api/client';
import {
  ORDER_STATUSES,
  formatMoney,
  formatOrderDate,
  getStatusMeta,
} from '../../data/orderStatuses';
import { getPaymentMethodLabel } from '../../data/paymentMethods';
import AdminPageShell from './AdminPageShell';

export default function OrdersAdmin() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.success || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (location.state?.success) {
      setSuccess(location.state.success);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  async function load() {
    setLoading(true);
    setError('');
    try {
      setOrders(await api.adminGetOrders());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const counts = useMemo(() => {
    const map = { all: orders.length };
    ORDER_STATUSES.forEach((s) => {
      map[s.id] = orders.filter((o) => o.status === s.id).length;
    });
    return map;
  }, [orders]);

  return (
    <AdminPageShell title="Orders">
      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      <div className="admin-panel">
        <div className="admin-actions admin-actions-bar">
          <Link to="/admin/orders/new" className="admin-btn admin-btn-primary">
            + Add order
          </Link>
        </div>
        <p className="admin-panel-desc">
          Website checkout and manual orders (phone / WhatsApp / shop). Open any order to update
          status or print a delivery slip. Sample demo orders are loaded for slip design — you can
          delete them when you go live.
        </p>

        <div className="admin-order-filters">
          <button
            type="button"
            className={`admin-filter-chip${statusFilter === 'all' ? ' is-active' : ''}`}
            onClick={() => setStatusFilter('all')}
          >
            All ({counts.all})
          </button>
          {ORDER_STATUSES.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`admin-filter-chip${statusFilter === s.id ? ' is-active' : ''}`}
              onClick={() => setStatusFilter(s.id)}
            >
              {s.label} ({counts[s.id] || 0})
            </button>
          ))}
        </div>

        {loading ? (
          <p className="admin-muted">Loading orders…</p>
        ) : filtered.length === 0 ? (
          <p className="admin-muted">No orders in this view yet.</p>
        ) : (
          <div className="admin-table-wrap admin-mt-1">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Source</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => {
                  const meta = getStatusMeta(order.status);
                  return (
                    <tr key={order.id}>
                      <td>
                        <strong>{order.orderNumber}</strong>
                      </td>
                      <td>{formatOrderDate(order.createdAt)}</td>
                      <td>
                        {order.customer.name}
                        <br />
                        <small className="admin-muted">{order.customer.phone}</small>
                      </td>
                      <td>{order.items.length} item(s)</td>
                      <td>{formatMoney(order.total)}</td>
                      <td>
                        <span className="admin-source-pill">
                          {getPaymentMethodLabel()}
                        </span>
                      </td>
                      <td>
                        <span className="admin-source-pill">
                          {order.source === 'admin' ? 'Manual' : 'Website'}
                        </span>
                      </td>
                      <td>
                        <span
                          className="admin-status-pill"
                          style={{ color: meta.color, background: meta.bg }}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td>
                        <Link
                          to={`/admin/orders/${order.id}`}
                          className="admin-btn admin-btn-primary admin-btn-sm"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminPageShell>
  );
}
