import express from "express";
import {pool} from "../db.js";
import {requireAuth} from "../middleware/auth.js";

const r=express.Router();
r.use(requireAuth);

r.get("/orders", async (req,res)=>{
  const email = req.user.email;
  const q = await pool.query("SELECT id,status,total_cents,currency,created_at FROM orders WHERE email=$1 ORDER BY created_at DESC LIMIT 100",[email]);
  res.json(q.rows);
});


r.get("/reviews", async (req,res)=>{
  const email = req.user.email;
  const q = await pool.query(
    "SELECT id, product_key, rating, review_text, is_approved, created_at FROM reviews WHERE user_email=$1 ORDER BY created_at DESC LIMIT 100",
    [email]
  );
  res.json(q.rows);
});

export default r;

