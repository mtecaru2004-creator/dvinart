import express from "express";import {pool} from "../db.js";
import {getUser} from "../middleware/auth.js";
const r=express.Router();

async function getRates(){
  try{
    const q = await pool.query("SELECT currency, ron_per_unit FROM fx_rates");
    const rates={RON:1};
    q.rows.forEach(x=>rates[String(x.currency).toUpperCase()]=Number(x.ron_per_unit));
    return rates;
  }catch{ return {RON:1}; }
}

function convertRonToCurrencyCents(ron, currency, rates){
  const cur=String(currency||"RON").toUpperCase();
  const ronVal = Number(ron||0);
  if(cur==="RON") return Math.round(ronVal*100);
  const r = rates[cur] || rates.EUR || 5;
  const amt = ronVal / r;
  return Math.round(amt*100);
}


// Rule: sipet only pictata (server-side)
function validateItem(it){
  const opt=it.options||{};
  if(opt.frameType==="sipet" && it.technique!=="pictata") throw new Error("Sipet doar la pictata");
}

r.post("/", async (req,res)=>{
  try{
    const {customer,currency,items}=req.body||{};
    if(!customer?.customer_name||!customer?.email) return res.status(400).json({error:"Date client lipsă"});
    if(!Array.isArray(items)||items.length===0) return res.status(400).json({error:"Coș gol"});
    for(const it of items) validateItem(it);
    const cur=(currency||"RON").toUpperCase();
    const rates = await getRates();
    let total=0;
    for(const it of items){
      const unitCents = (typeof it.unit_price_ron !== 'undefined') ? convertRonToCurrencyCents(it.unit_price_ron, cur, rates) : (it.__unitCents||it.unit_price_cents||10000);
      it.__unitCents = unitCents;
      total += unitCents * (it.qty||1);
    }
    const q=await pool.query(
      `INSERT INTO orders(customer_name,email,phone,address_line1,city,country,currency,total_cents)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
      [customer.customer_name,customer.email,customer.phone||null,customer.address_line1||null,customer.city||null,customer.country||"RO",cur,total]
    );
    const orderId=q.rows[0].id;
    for(const it of items){
      await pool.query(
        `INSERT INTO order_items(order_id,product_id,product_title,technique,options_json,size_cm,qty,unit_price_cents)
         VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,
        [orderId,it.product_id||null,it.product_title,it.technique,JSON.stringify(it.options||{}),it.size_cm||null,it.qty||1,it.__unitCents||it.unit_price_cents||10000]
      );
    }
    res.json({orderId});
  }catch(e){
    res.status(400).json({error:e.message||"Eroare comandă"});
  }
});

r.get("/:id", async (req,res)=>{
  const id=Number(req.params.id);
  const o=await pool.query("SELECT * FROM orders WHERE id=$1",[id]);
  if(o.rowCount===0) return res.status(404).json({error:"Not found"});
  const items=await pool.query("SELECT * FROM order_items WHERE order_id=$1",[id]);
  res.json({order:o.rows[0],items:items.rows});
});

export default r;
