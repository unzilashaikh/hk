import nodemailer from 'nodemailer';

const DEFAULT_NOTIFY_EMAIL = 'contact.hkherbal@gmail.com';
const DEFAULT_DELIVERY_ESTIMATE = '3 to 5 business days';

export function isMailConfigured() {
  return Boolean(
    process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim(),
  );
}

function getShopNotifyEmail(settings) {
  return (
    process.env.ORDER_NOTIFY_EMAIL?.trim() ||
    settings?.email?.trim() ||
    DEFAULT_NOTIFY_EMAIL
  );
}

function getDeliveryEstimate(settings) {
  return (
    settings?.order_delivery_estimate?.trim() ||
    process.env.ORDER_DELIVERY_ESTIMATE?.trim() ||
    DEFAULT_DELIVERY_ESTIMATE
  );
}

function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim() || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASS.trim(),
    },
  });
}

function getFromAddress() {
  return (
    process.env.SMTP_FROM?.trim() ||
    process.env.SMTP_USER.trim() ||
    DEFAULT_NOTIFY_EMAIL
  );
}

function paymentLabel() {
  return 'Cash on delivery';
}

function formatMoney(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString('en-PK')}`;
}

function buildShopOrderEmail(order) {
  const itemsText = (order.items || [])
    .map((i) => `  • ${i.name} × ${i.quantity} — ${formatMoney(i.lineTotal)}`)
    .join('\n');

  const itemsHtml = (order.items || [])
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${i.name}</td><td align="center">${i.quantity}</td><td align="right">${formatMoney(i.lineTotal)}</td></tr>`,
    )
    .join('');

  const subject = `New order ${order.orderNumber} — ${order.customer.name}`;

  const text = [
    `New website order: ${order.orderNumber}`,
    '',
    `Customer: ${order.customer.name}`,
    `Phone: ${order.customer.phone}`,
    `Email: ${order.customer.email}`,
    `City: ${order.customer.city}`,
    `Address: ${order.customer.address}`,
    '',
    `Payment: ${paymentLabel(order)}`,
    '',
    'Items:',
    itemsText,
    '',
    `Total: ${formatMoney(order.total)}`,
    order.notes ? `\nNotes: ${order.notes}` : '',
    '',
    '— HK Herbals website',
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:560px;color:#0f172a">
      <h2 style="color:#1b4332;margin:0 0 12px">New order ${order.orderNumber}</h2>
      <p style="margin:0 0 16px;color:#64748b">A customer placed an order on the HK Herbals website.</p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
        <tr><td style="padding:4px 0;color:#64748b">Customer</td><td><strong>${order.customer.name}</strong></td></tr>
        <tr><td style="padding:4px 0;color:#64748b">Phone</td><td>${order.customer.phone}</td></tr>
        <tr><td style="padding:4px 0;color:#64748b">Email</td><td>${order.customer.email}</td></tr>
        <tr><td style="padding:4px 0;color:#64748b">City</td><td>${order.customer.city}</td></tr>
        <tr><td style="padding:4px 0;color:#64748b">Address</td><td>${order.customer.address}</td></tr>
        <tr><td style="padding:4px 0;color:#64748b">Payment</td><td>${paymentLabel(order)}</td></tr>
      </table>
      <table style="width:100%;border-collapse:collapse;border-top:1px solid #e2e8f0">
        <thead>
          <tr style="color:#64748b;font-size:12px;text-align:left">
            <th style="padding:8px 0">Product</th>
            <th align="center">Qty</th>
            <th align="right">Amount</th>
          </tr>
        </thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <p style="margin:16px 0 0;font-size:18px"><strong>Total: ${formatMoney(order.total)}</strong></p>
      ${order.notes ? `<p style="margin:12px 0 0;color:#64748b"><em>Notes:</em> ${order.notes}</p>` : ''}
    </div>
  `;

  return { subject, text, html };
}

function buildCustomerOrderEmail(order, settings) {
  const brand = settings?.brand_name?.trim() || 'HK Herbals';
  const delivery = getDeliveryEstimate(settings);
  const phone = settings?.phone?.trim() || '';
  const shopEmail = settings?.email?.trim() || DEFAULT_NOTIFY_EMAIL;

  const itemsText = (order.items || [])
    .map((i) => `  • ${i.name} × ${i.quantity} — ${formatMoney(i.lineTotal)}`)
    .join('\n');

  const itemsHtml = (order.items || [])
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${i.name}</td><td align="center">${i.quantity}</td><td align="right">${formatMoney(i.lineTotal)}</td></tr>`,
    )
    .join('');

  const subject = `Thank you for your order — ${order.orderNumber}`;

  const deliveryNote = 'Pay when your order arrives (cash on delivery).';

  const text = [
    `Dear ${order.customer.name},`,
    '',
    `Thank you for ordering from ${brand}!`,
    '',
    `Your order ${order.orderNumber} has been placed successfully.`,
    `Expected delivery: ${delivery}`,
    '',
    deliveryNote,
    '',
    'Order summary:',
    itemsText,
    '',
    `Total: ${formatMoney(order.total)}`,
    '',
    `Delivery address: ${order.customer.address}, ${order.customer.city}`,
    order.notes ? `Your notes: ${order.notes}` : null,
    '',
    `We will contact you on ${order.customer.phone} before dispatch.`,
    phone ? `Questions? Call us at ${phone} or email ${shopEmail}.` : `Questions? Email ${shopEmail}.`,
    '',
    `— ${brand}`,
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family:system-ui,sans-serif;max-width:560px;color:#0f172a;line-height:1.5">
      <h2 style="color:#1b4332;margin:0 0 8px">Thank you for your order!</h2>
      <p style="margin:0 0 16px">Dear <strong>${order.customer.name}</strong>, your order has been placed successfully.</p>
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:14px 16px;margin-bottom:20px">
        <p style="margin:0 0 6px"><strong>Order number:</strong> ${order.orderNumber}</p>
        <p style="margin:0 0 6px"><strong>Expected delivery:</strong> ${delivery}</p>
        <p style="margin:0;color:#166534">${deliveryNote}</p>
      </div>
      <table style="width:100%;border-collapse:collapse;border-top:1px solid #e2e8f0;margin-bottom:12px">
        <thead>
          <tr style="color:#64748b;font-size:12px;text-align:left">
            <th style="padding:8px 0">Product</th>
            <th align="center">Qty</th>
            <th align="right">Amount</th>
          </tr>
        </thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <p style="margin:0 0 16px;font-size:18px"><strong>Total: ${formatMoney(order.total)}</strong></p>
      <p style="margin:0 0 8px;color:#64748b"><strong>Deliver to:</strong> ${order.customer.address}, ${order.customer.city}</p>
      <p style="margin:0;color:#64748b">We will call or message you on <strong>${order.customer.phone}</strong> before dispatch.</p>
      <p style="margin:16px 0 0;font-size:13px;color:#64748b">— ${brand}${phone ? ` · ${phone}` : ''}</p>
    </div>
  `;

  return { subject, text, html };
}

async function sendShopNotification(order, settings) {
  const to = getShopNotifyEmail(settings);
  const { subject, text, html } = buildShopOrderEmail(order);

  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"HK Herbals" <${getFromAddress()}>`,
    to,
    subject,
    text,
    html,
    replyTo: order.customer?.email || undefined,
  });

  console.log(`[mail] Shop notification sent to ${to} (${order.orderNumber})`);
  return { sent: true, to };
}

async function sendCustomerConfirmation(order, settings) {
  const customerEmail = order.customer?.email?.trim();
  if (!customerEmail) {
    return { sent: false, reason: 'no_customer_email' };
  }

  const { subject, text, html } = buildCustomerOrderEmail(order, settings);

  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"HK Herbals" <${getFromAddress()}>`,
    to: customerEmail,
    subject,
    text,
    html,
    replyTo: getShopNotifyEmail(settings),
  });

  console.log(`[mail] Customer confirmation sent to ${customerEmail} (${order.orderNumber})`);
  return { sent: true, to: customerEmail };
}

/** @deprecated Use sendOrderEmails */
export async function sendOrderNotification(order, settings = {}) {
  return sendOrderEmails(order, settings);
}

export async function sendOrderEmails(order, settings = {}) {
  if (!isMailConfigured()) {
    console.warn('[mail] SMTP not configured — set SMTP_USER and SMTP_PASS in backend .env');
    return { shop: { sent: false, reason: 'not_configured' }, customer: { sent: false, reason: 'not_configured' } };
  }

  const results = await Promise.allSettled([
    sendShopNotification(order, settings),
    sendCustomerConfirmation(order, settings),
  ]);

  const shop = results[0].status === 'fulfilled' ? results[0].value : { sent: false, reason: results[0].reason?.message };
  const customer = results[1].status === 'fulfilled' ? results[1].value : { sent: false, reason: results[1].reason?.message };

  if (results[0].status === 'rejected') {
    console.error('[mail] Shop notification failed:', results[0].reason?.message);
  }
  if (results[1].status === 'rejected') {
    console.error('[mail] Customer confirmation failed:', results[1].reason?.message);
  }

  return { shop, customer };
}
