import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import {
  ORDER_STATUSES,
  formatMoney,
  formatOrderDate,
  getStatusMeta,
} from '../../data/orderStatuses';
import AdminPageShell from './AdminPageShell';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .adminStats()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminPageShell title="Dashboard">
      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-dash-welcome">
        {(data?.ordersPending ?? 0) > 0 && (
          <Link to="/admin/orders" className="admin-dash-alert">
            <strong>{data.ordersPending}</strong> pending order{data.ordersPending > 1 ? 's' : ''} need attention
          </Link>
        )}
      </div>

      <div className="admin-stats">
        <Link to="/admin/products" className="admin-stat-card admin-stat-card-link">
          <strong>{data?.products ?? '—'}</strong>
          <span>Products</span>
        </Link>
        <Link to="/admin/orders" className="admin-stat-card admin-stat-card-link">
          <strong>{data?.orders ?? '—'}</strong>
          <span>Total orders</span>
        </Link>
        <Link to="/admin/orders" className="admin-stat-card admin-stat-card-link">
          <strong>{data?.ordersPending ?? '—'}</strong>
          <span>Pending orders</span>
        </Link>
        <Link to="/admin/messages" className="admin-stat-card admin-stat-card-link">
          <strong>{data?.unread ?? '—'}</strong>
          <span>Unread messages</span>
        </Link>
        <Link to="/admin/gallery" className="admin-stat-card admin-stat-card-link">
          <strong>{data?.gallery ?? '—'}</strong>
          <span>Gallery</span>
        </Link>
        <Link to="/admin/messages" className="admin-stat-card admin-stat-card-link">
          <strong>{data?.messages ?? '—'}</strong>
          <span>All messages</span>
        </Link>
      </div>

      {loading ? (
        <p className="admin-muted">Loading overview…</p>
      ) : (
        <div className="admin-dash-grid">
          <section className="admin-panel admin-dash-panel">
            <div className="admin-dash-panel-head">
              <h2>Recent orders</h2>
              <div className="admin-dash-panel-actions">
                <Link to="/admin/orders/new" className="admin-btn admin-btn-primary admin-btn-sm">
                  + Add order
                </Link>
                <Link to="/admin/orders" className="admin-btn admin-btn-ghost admin-btn-sm">
                  View all
                </Link>
              </div>
            </div>

            {data?.orderByStatus && (
              <div className="admin-dash-status-row">
                {ORDER_STATUSES.map((s) => {
                  const count = data.orderByStatus[s.id] || 0;
                  if (!count) return null;
                  return (
                    <span
                      key={s.id}
                      className="admin-status-pill"
                      style={{ color: s.color, background: s.bg }}
                    >
                      {s.label}: {count}
                    </span>
                  );
                })}
              </div>
            )}

            {data?.recentOrders?.length ? (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentOrders.map((order) => {
                      const meta = getStatusMeta(order.status);
                      return (
                        <tr key={order.id}>
                          <td>
                            <strong>{order.orderNumber}</strong>
                            <br />
                            <small className="admin-muted">{formatOrderDate(order.createdAt)}</small>
                          </td>
                          <td>
                            {order.customer.name}
                            <br />
                            <small className="admin-muted">{order.customer.phone}</small>
                          </td>
                          <td>{formatMoney(order.total)}</td>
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
                              className="admin-btn admin-btn-ghost admin-btn-sm"
                            >
                              Open
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="admin-muted admin-dash-empty">
                No orders yet.{' '}
                <Link to="/admin/orders/new">Create the first order</Link> or wait for website checkout.
              </p>
            )}
          </section>

          <section className="admin-panel admin-dash-panel">
            <div className="admin-dash-panel-head">
              <h2>Recent messages</h2>
              <Link to="/admin/messages" className="admin-btn admin-btn-ghost admin-btn-sm">
                View all
              </Link>
            </div>

            {data?.recentMessages?.length ? (
              <ul className="admin-dash-message-list">
                {data.recentMessages.map((msg) => (
                  <li key={msg.id} className={msg.read ? '' : 'is-unread'}>
                    <div className="admin-dash-message-top">
                      <strong>{msg.name}</strong>
                      <time className="admin-muted">
                        {formatOrderDate(msg.createdAt)}
                      </time>
                    </div>
                    <p className="admin-dash-message-phone">{msg.phone} · {msg.email}</p>
                    <p className="admin-dash-message-text">{msg.message}</p>
                    {!msg.read && <span className="admin-badge">New</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="admin-muted admin-dash-empty">
                No contact messages yet. They appear when someone uses the website contact form.
              </p>
            )}
          </section>
        </div>
      )}
    </AdminPageShell>
  );
}
