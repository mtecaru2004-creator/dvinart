import express from "express";
import { pool } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const r = express.Router();

async function ensureReviews(){
  await pool.query(`
    CREATE TABLE IF NOT EXISTS reviews(
      id SERIAL PRIMARY KEY,
      product_key TEXT NOT NULL,
      user_email TEXT NOT NULL,
      user_name TEXT,
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      review_text TEXT NOT NULL,
      is_approved BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE(product_key, user_email)
    );
  `);
}
ensureReviews();

r.get("/", async (req,res)=>{
  const product = String(req.query.product || "").trim();
  if(!product) return res.status(400).json({error:"product required"});
  const q = await pool.query(
    "SELECT id, user_name, rating, review_text, created_at FROM reviews WHERE product_key=$1 AND is_approved=true ORDER BY created_at DESC",
    [product]
  );
  const avg = q.rows.length ? (q.rows.reduce((s,x)=>s+Number(x.rating||0),0) / q.rows.length) : 0;
  res.json({items:q.rows, count:q.rows.length, avg});
});

r.post("/", requireAuth, async (req,res)=>{
  const { product_key, rating, review_text } = req.body || {};
  const product = String(product_key || "").trim();
  const rate = Number(rating || 0);
  const text = String(review_text || "").trim();
  if(!product) return res.status(400).json({error:"product_key required"});
  if(!(rate >=1 && rate <=5)) return res.status(400).json({error:"rating invalid"});
  if(text.length < 5) return res.status(400).json({error:"Review prea scurt"});
  const user_email = req.user.email;
  const user_name = (req.user.full_name || req.user.email || "").split("@")[0];

  const q = await pool.query(
    `INSERT INTO reviews(product_key,user_email,user_name,rating,review_text,is_approved)
     VALUES($1,$2,$3,$4,$5,false)
     ON CONFLICT(product_key,user_email)
     DO UPDATE SET rating=EXCLUDED.rating, review_text=EXCLUDED.review_text, created_at=NOW(), is_approved=false
     RETURNING id, product_key, user_email, user_name, rating, review_text, is_approved, created_at`,
    [product, user_email, user_name, rate, text]
  );
  res.json({ok:true, review:q.rows[0], message:"Review trimis. Va apărea după aprobare."});
});

export default r;
