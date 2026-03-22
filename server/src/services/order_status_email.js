import {sendMail} from "./email.js";
import {config} from "../config.js";

const STATUS_LABELS_RO = {
  CREATED: "Nouă",
  PAID: "Plătită",
  IN_PRODUCTION: "În lucru",
  SHIPPED: "Expediată",
  COMPLETED: "Finalizată",
  CANCELED: "Anulată"
};

const STATUS_LABELS_EN = {
  CREATED: "New",
  PAID: "Paid",
  IN_PRODUCTION: "In production",
  SHIPPED: "Shipped",
  COMPLETED: "Completed",
  CANCELED: "Canceled"
};

export const ALLOWED_ORDER_STATUSES = Object.keys(STATUS_LABELS_RO);

function makeEmailHtml({order, newStatus}) {
  const ro = STATUS_LABELS_RO[newStatus] || newStatus;
  const en = STATUS_LABELS_EN[newStatus] || newStatus;

  return `
    <div style="font-family:Arial,sans-serif;line-height:1.5">
      <h2>Dvinart – Actualizare comandă</h2>
      <p>Comanda <strong>#${order.id}</strong> a fost actualizată la status: <strong>${ro}</strong>.</p>
      <hr/>
      <h3>Dvinart – Order update</h3>
      <p>Your order <strong>#${order.id}</strong> status is now: <strong>${en}</strong>.</p>

      <p style="margin-top:14px;opacity:.85">
        Email client: ${order.email}<br/>
        Total: ${(order.total_cents/100).toFixed(2)} ${order.currency}<br/>
        Data: ${order.created_at}
      </p>
    </div>
  `.trim();
}

export async function sendOrderStatusEmails({order, newStatus}) {
  if (String(config.STATUS_EMAIL_ENABLED) !== "1") return;

  const subjectRo = `Dvinart: Comanda #${order.id} – ${STATUS_LABELS_RO[newStatus] || newStatus}`;
  const subjectEn = `Dvinart: Order #${order.id} – ${STATUS_LABELS_EN[newStatus] || newStatus}`;
  const subject = `${subjectRo} / ${subjectEn}`;

  const html = makeEmailHtml({order, newStatus});

  // Customer
  await sendMail({to: order.email, subject, html});

  // Admin notify
  const adminTo = config.ADMIN_NOTIFY_EMAIL || "";
  if (adminTo && adminTo.toLowerCase() !== order.email.toLowerCase()) {
    await sendMail({to: adminTo, subject: `[ADMIN] ${subject}`, html});
  }
}
