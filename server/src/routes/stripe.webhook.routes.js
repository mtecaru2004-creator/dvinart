import Stripe from "stripe";
import {config} from "../config.js";import {pool} from "../db.js";
// import {createAwbIfPossible} from "../services/shipping.cargus.js";
// import {createInvoiceIfPossible} from "../services/invoice.smartbill.js";
import {sendOrderConfirmation} from "../services/order_confirmation_email.js";

const stripe=new Stripe(config.STRIPE_SECRET_KEY);

export default async function stripeWebhook(req,res){
  const sig=req.headers["stripe-signature"];
  let event;
  try{ event=stripe.webhooks.constructEvent(req.body, sig, config.STRIPE_WEBHOOK_SECRET); }
  catch(e){ return res.status(400).send(`Webhook Error: ${e.message}`); }

  try{
    if(event.type==="checkout.session.completed"){
      const session=event.data.object;
      const orderId=Number(session.metadata?.orderId);
      if(orderId){
        await pool.query("UPDATE orders SET payment_status='PAID', status='PAID', stripe_payment_intent=$1 WHERE id=$2",
          [session.payment_intent||null, orderId]);
        // după ce ai credențiale:
        // await createAwbIfPossible(orderId);
        // await createInvoiceIfPossible(orderId);
        await sendOrderConfirmation(orderId);
      }
    }
    res.json({received:true});
  }catch(e){
    console.error(e);
    res.status(500).send("Webhook failed");
  }
}
