import express from "express";import Stripe from "stripe";
import {config} from "../config.js";import {pool} from "../db.js";
const r=express.Router();const stripe=new Stripe(config.STRIPE_SECRET_KEY);

r.post("/checkout-session", async (req,res)=>{
  const {orderId}=req.body||{};
  if(!orderId) return res.status(400).json({error:"orderId lipsă"});
  const o=await pool.query("SELECT * FROM orders WHERE id=$1",[orderId]);
  if(o.rowCount===0) return res.status(404).json({error:"Order not found"});
  const order=o.rows[0];
  const items=await pool.query("SELECT * FROM order_items WHERE order_id=$1",[orderId]);
  const line_items = items.rows.map(it=>({
    quantity: it.qty,
    price_data:{
      currency: order.currency.toLowerCase(),
      product_data:{name: it.product_title},
      unit_amount: it.unit_price_cents
    }
  }));
  const session = await stripe.checkout.sessions.create({
    mode:"payment",
    line_items,
    success_url:`${config.FRONTEND_ORIGIN}/checkout.html?success=1&orderId=${orderId}`,
    cancel_url:`${config.FRONTEND_ORIGIN}/checkout.html?canceled=1&orderId=${orderId}`,
    customer_email: order.email,
    metadata:{orderId:String(orderId)}
  });
  await pool.query("UPDATE orders SET stripe_session_id=$1 WHERE id=$2",[session.id,orderId]);
  res.json({url: session.url});
});
export default r;
