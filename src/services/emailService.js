import nodemailer from 'nodemailer';

let cachedTransporter;

function getTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return cachedTransporter;
}

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

export async function sendOrderReceipt(order) {
  const transporter = getTransporter();
  if (!transporter) {
    console.warn('SMTP is not configured; receipt email was not sent.');
    return { sent: false, reason: 'not_configured' };
  }
  const lines = (order.items || []).map(item => `
    <tr>
      <td style="padding:12px 8px;border-bottom:1px solid #e7e4dc">${escapeHtml(item.title)}${item.size ? ` · размер ${escapeHtml(item.size)}` : ''} × ${item.quantity}</td>
      <td style="padding:12px 8px;border-bottom:1px solid #e7e4dc;text-align:right;white-space:nowrap">${(item.price * item.quantity).toLocaleString('ru-RU')} ₽</td>
    </tr>`).join('');
  const orderId = String(order._id);
  await transporter.sendMail({
    from: process.env.MAIL_FROM || `Adamas <${process.env.SMTP_USER}>`,
    to: order.customerEmail,
    subject: `Adamas — подтверждение заказа ${orderId.slice(-8).toUpperCase()}`,
    text: `Спасибо за покупку в Adamas. Заказ ${orderId}. Сумма: ${Number(order.price).toLocaleString('ru-RU')} ₽.`,
    html: `<!doctype html><html><body style="margin:0;background:#f7f7f4;color:#272b28;font-family:Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:32px 12px"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#fff;border:1px solid #e7e4dc"><tr><td style="padding:32px"><div style="font-size:12px;letter-spacing:5px;color:#35786b">ADAMAS</div><h1 style="font-family:Georgia,serif;font-size:28px;font-weight:400;margin:24px 0 8px">Благодарим за покупку</h1><p style="color:#707772">Заказ №${escapeHtml(orderId.slice(-8).toUpperCase())} успешно оплачен.</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:24px;border-collapse:collapse">${lines}<tr><td style="padding:18px 8px;font-weight:bold">Итого</td><td style="padding:18px 8px;text-align:right;font-weight:bold">${Number(order.price).toLocaleString('ru-RU')} ₽</td></tr></table><p style="margin-top:28px;color:#707772;font-size:13px">Статус заказа: ${escapeHtml(order.status)}.<br>Это электронное подтверждение заказа.</p></td></tr></table></td></tr></table></body></html>`,
  });
  return { sent: true };
}
