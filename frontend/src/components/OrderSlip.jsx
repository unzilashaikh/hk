import { formatMoney, formatOrderDate, getStatusMeta } from '../data/orderStatuses';
import { getPaymentMethodLabel } from '../data/paymentMethods';
import { useSettings } from '../context/SettingsContext';
import { contactEmail, contactPhone } from '../utils/contactInfo';
import logoBg from '../assets/logobg.png';

export default function OrderSlip({ order, printMode }) {
  const settings = useSettings();
  const status = getStatusMeta(order.status);
  const brandName = settings.brand_name || 'HK Herbals';

  return (
    <article className={`order-slip${printMode ? ' order-slip-print' : ''}`} id="order-slip">
      <div className="order-slip-watermark" aria-hidden="true">
        <img src={logoBg} alt="" />
      </div>

      <div className="order-slip-content">
        <header className="order-slip-header">
          <div className="order-slip-brand-block">
            <img src={logoBg} alt={brandName} className="order-slip-logo" />
            <div>
              <strong className="order-slip-brand">{brandName}</strong>
              <p className="order-slip-tagline">{settings.tagline}</p>
            </div>
          </div>
          <div className="order-slip-meta">
            <span className="order-slip-label">Order slip</span>
            <strong className="order-slip-number">{order.orderNumber}</strong>
            <span className="order-slip-date">{formatOrderDate(order.createdAt)}</span>
          </div>
        </header>

        <div className="order-slip-status-row">
          <span
            className="order-slip-status"
            style={{ color: status.color, background: status.bg }}
          >
            {status.label}
          </span>
          <span className="order-slip-payment">Payment: {getPaymentMethodLabel()}</span>
        </div>

        <section className="order-slip-section">
          <h3>Customer</h3>
          <dl className="order-slip-dl">
            <div>
              <dt>Name</dt>
              <dd>{order.customer.name}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{order.customer.phone}</dd>
            </div>
            {order.customer.email && (
              <div>
                <dt>Email</dt>
                <dd>{order.customer.email}</dd>
              </div>
            )}
            <div>
              <dt>Address</dt>
              <dd>{order.customer.address || '—'}</dd>
            </div>
            <div>
              <dt>City</dt>
              <dd>{order.customer.city || '—'}</dd>
            </div>
          </dl>
        </section>

        <section className="order-slip-section">
          <h3>Items</h3>
          <table className="order-slip-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={`${item.productId}-${i}`}>
                  <td>
                    {item.name}
                    {item.skinType && <small> ({item.skinType})</small>}
                  </td>
                  <td>{item.quantity}</td>
                  <td>{formatMoney(item.price)}</td>
                  <td>{formatMoney(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <footer className="order-slip-totals">
          <div>
            <span>Subtotal</span>
            <strong>{formatMoney(order.subtotal)}</strong>
          </div>
          <div>
            <span>Shipping</span>
            <strong>{formatMoney(order.shipping)}</strong>
          </div>
          <div className="order-slip-grand">
            <span>Total</span>
            <strong>{formatMoney(order.total)}</strong>
          </div>
        </footer>

        {order.notes && (
          <p className="order-slip-notes">
            <strong>Customer note:</strong> {order.notes}
          </p>
        )}
        {order.adminNotes && (
          <p className="order-slip-notes order-slip-admin-notes">
            <strong>Internal note:</strong> {order.adminNotes}
          </p>
        )}

        <p className="order-slip-footer">
          {contactPhone(settings)} · {contactEmail(settings)} · {settings.address}
        </p>
      </div>
    </article>
  );
}
