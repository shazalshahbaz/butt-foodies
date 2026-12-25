import nodemailer from 'nodemailer';

export const isEmailConfigured = () =>
  Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

const createTransporter = () =>
  nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!isEmailConfigured()) {
    return {
      ok: false,
      status: 'Disabled',
      error: 'EMAIL_USER / EMAIL_PASS not configured in server/.env.',
    };
  }
  if (!to) {
    return { ok: false, status: 'Skipped', error: 'No recipient email provided.' };
  }

  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: `"Butt Foodies" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });
    return { ok: true, status: 'Sent', messageId: info.messageId };
  } catch (err) {
    return { ok: false, status: 'Failed', error: err.message };
  }
};

export const sendNewOrderEmails = async (order) => {
  const itemsHtml = (order.items || [])
    .map(
      (i) =>
        `<tr>
          <td style="padding:6px 0;">${i.quantity}x ${i.name}</td>
          <td style="padding:6px 0;text-align:right;"><strong>Rs. ${i.lineTotal}</strong></td>
        </tr>`
    )
    .join('');

  const summaryHtml = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #eee;border-radius:12px;overflow:hidden;">
      <div style="background:#991b1b;color:#fff;padding:18px 24px;">
        <h2 style="margin:0;">Butt Foodies — Order #${order.orderNumber}</h2>
      </div>
      <div style="padding:20px 24px;color:#1c1917;">
        <p><strong>Customer:</strong> ${order.customerName} (${order.customerPhone})</p>
        <p><strong>Address:</strong> ${order.deliveryAddress?.street}, ${order.deliveryAddress?.city}</p>
        <p><strong>Payment:</strong> ${order.paymentMethod} (${order.paymentStatus})</p>
        <table style="width:100%;border-top:1px solid #eee;border-bottom:1px solid #eee;margin:14px 0;">
          ${itemsHtml}
        </table>
        <p style="font-size:16px;"><strong>Grand Total: Rs. ${order.grandTotal}</strong></p>
        <p style="font-size:13px;color:#57534e;">Estimated Delivery: ${order.estimatedDeliveryTime || '30–40 min'}</p>
      </div>
    </div>
  `;

  // 1. Admin alert email
  const adminTo = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.EMAIL_USER;
  await sendEmail({
    to: adminTo,
    subject: `New Order #${order.orderNumber} — Rs. ${order.grandTotal}`,
    text: `New Butt Foodies order #${order.orderNumber} from ${order.customerName} (${order.customerPhone}). Total: Rs. ${order.grandTotal}.`,
    html: summaryHtml,
  });

  // 2. Customer confirmation email (if email was provided at checkout)
  if (order.customerEmail) {
    await sendEmail({
      to: order.customerEmail,
      subject: `Order Confirmed #${order.orderNumber} — Butt Foodies`,
      text: `Assalam-o-Alaikum ${order.customerName}! Your Butt Foodies order #${order.orderNumber} has been received. Total: Rs. ${order.grandTotal}. ETA: ${order.estimatedDeliveryTime || '30–40 min'}.`,
      html: summaryHtml,
    });
  }
};

export const sendOrderStatusEmail = async (order) => {
  if (!order.customerEmail) return;
  await sendEmail({
    to: order.customerEmail,
    subject: `Order #${order.orderNumber} Update: ${order.orderStatus}`,
    text: `Assalam-o-Alaikum ${order.customerName}! Your Butt Foodies order #${order.orderNumber} status is now "${order.orderStatus}". Estimated delivery: ${order.estimatedDeliveryTime || '30–40 min'}.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #eee;border-radius:12px;">
        <h2 style="color:#991b1b;margin-top:0;">Butt Foodies Update</h2>
        <p>Assalam-o-Alaikum <strong>${order.customerName}</strong>,</p>
        <p>Your order <strong>#${order.orderNumber}</strong> status is now: <strong style="color:#991b1b;">${order.orderStatus}</strong>.</p>
        <p>Estimated Delivery Time: <strong>${order.estimatedDeliveryTime || '30–40 min'}</strong></p>
        <p style="font-size:13px;color:#57534e;">Thank you for ordering from Butt Foodies!</p>
      </div>
    `,
  });
};