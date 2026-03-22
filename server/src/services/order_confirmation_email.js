import {sendMail} from "./email.js";
import {config} from "../config.js";
import {pool} from "../db.js";

export async function sendOrderConfirmation(orderId){
  const o = await pool.query("SELECT * FROM orders WHERE id=$1",[orderId]);
  if(!o.rowCount) return;
  const order = o.rows[0];
  const items = await pool.query("SELECT * FROM order_items WHERE order_id=$1",[orderId]);

  const lines = items.rows.map(it=>{
    const opt = it.options_json || {};
    return `<li><strong>${it.product_title}</strong> (${it.technique}) • ${it.qty} x ${(it.unit_price_cents/100).toFixed(2)} ${order.currency}</li>`;
  }).join("");

  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5">
      <h2>Dvinart – Confirmare comandă</h2>
      <p>Comanda <strong>#${order.id}</strong> a fost înregistrată și plătită.</p>
      <ul>${lines}</ul>
      <p><strong>Total:</strong> ${(order.total_cents/100).toFixed(2)} ${order.currency}</p>
      <p style="opacity:.85">Vei primi actualizări pe email când statusul se schimbă.</p>
      <hr/>
      <h3>Dvinart – Order confirmation</h3>
      <p>Your order <strong>#${order.id}</strong> has been received and paid.</p>
    </div>
  `.trim();

  const subject = `Dvinart: Comanda #${order.id} confirmată / Order confirmed`;

  await sendMail({to: order.email, subject, html});
  if(config.ADMIN_NOTIFY_EMAIL){
    await sendMail({to: config.ADMIN_NOTIFY_EMAIL, subject: `[ADMIN] ${subject}`, html});
  }
}
