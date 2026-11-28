import nodemailer from 'nodemailer';
import MailSettings from '../models/MailSettings.js';

let cachedTransporter = null;
let cachedConfigSignature = '';

async function resolveMailConfig() {
  let dbSettings = null;
  try {
    dbSettings = await MailSettings.findOne({ key: 'default' }).lean();
  } catch (error) {
    console.warn('Failed to read MailSettings from DB, falling back to env:', error.message);
  }

  const host = (dbSettings?.host || process.env.SMTP_HOST || '').trim();
  const port = Number(dbSettings?.port || process.env.SMTP_PORT || 587);
  const secure = typeof dbSettings?.secure === 'boolean'
    ? dbSettings.secure
    : String(process.env.SMTP_SECURE || '').toLowerCase() === 'true';
  const user = (dbSettings?.user || process.env.SMTP_USER || '').trim();
  const pass = dbSettings?.pass || process.env.SMTP_PASS || '';
  const from = (dbSettings?.from || process.env.MAIL_FROM || (user ? `Adamas <${user}>` : '')).trim();

  return { host, port, secure, user, pass, from };
}

export function resetMailTransporter() {
  cachedTransporter = null;
  cachedConfigSignature = '';
}

async function getTransporter() {
  const config = await resolveMailConfig();
  if (!config.host || !config.user || !config.pass) {
    return { transporter: null, config };
  }

  const signature = JSON.stringify(config);
  if (!cachedTransporter || cachedConfigSignature !== signature) {
    cachedTransporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: {
        user: config.user,
        pass: config.pass,
      },
    });
    cachedConfigSignature = signature;
  }

  return { transporter: cachedTransporter, config };
}

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}[character]));

export async function sendOrderReceipt(order) {
  if (!order?.customerEmail) {
    console.warn('Order customerEmail is missing; receipt email was not sent.');
    return { sent: false, reason: 'missing_recipient' };
  }

  const { transporter, config } = await getTransporter();
  if (!transporter) {
    console.warn('SMTP is not configured; receipt email was not sent.');
    return { sent: false, reason: 'not_configured' };
  }

  const totalPrice = Number(order.price ?? order.totalPrice ?? order.total ?? 0);

  const lines = (order.items || []).map(item => {
    const meta = [item.metal, item.gem, item.size ? `размер ${item.size}` : null]
      .filter(Boolean)
      .map(escapeHtml)
      .join(' · ');

    return `
      <tr>
        <td style="padding:12px 8px;border-bottom:1px solid #e7e4dc">
          <div>${escapeHtml(item.title)} × ${Number(item.quantity || 1)}</div>
          ${meta ? `<div style="font-size:12px;color:#707772;margin-top:4px">${meta}</div>` : ''}
        </td>
        <td style="padding:12px 8px;border-bottom:1px solid #e7e4dc;text-align:right;white-space:nowrap">${(Number(item.price || 0) * Number(item.quantity || 1)).toLocaleString('ru-RU')} ₽</td>
      </tr>`;
  }).join('');

  const orderId = String(order._id);

  await transporter.sendMail({
    from: config.from || `Adamas <${config.user}>`,
    to: order.customerEmail,
    subject: `Adamas — подтверждение заказа ${orderId.slice(-8).toUpperCase()}`,
    text: `Спасибо за покупку в Adamas. Заказ ${orderId}. Сумма: ${totalPrice.toLocaleString('ru-RU')} ₽.`,
    html: `<!doctype html><html><body style="margin:0;background:#f7f7f4;color:#272b28;font-family:Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:32px 12px"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#fff;border:1px solid #e7e4dc"><tr><td style="padding:32px"><div style="font-size:12px;letter-spacing:5px;color:#35786b">ADAMAS</div><h1 style="font-family:Georgia,serif;font-size:28px;font-weight:400;margin:24px 0 8px">Благодарим за покупку</h1><p style="color:#707772">Заказ №${escapeHtml(orderId.slice(-8).toUpperCase())} успешно оплачен.</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:24px;border-collapse:collapse">${lines}<tr><td style="padding:18px 8px;font-weight:bold">Итого</td><td style="padding:18px 8px;text-align:right;font-weight:bold">${totalPrice.toLocaleString('ru-RU')} ₽</td></tr></table><p style="margin-top:28px;color:#707772;font-size:13px">Статус заказа: ${escapeHtml(order.status)}.<br>Это электронное подтверждение заказа.</p></td></tr></table></td></tr></table></body></html>`,
  });

  return { sent: true };
}