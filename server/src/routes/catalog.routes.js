import express from "express";import {pool} from "../db.js";
const r=express.Router();
r.get("/products", async (req,res)=>{
  const {category,search}=req.query;
  const params=[]; let where="WHERE is_active=true";
  if(category){ params.push(category); where+=` AND category=$${params.length}`; }
  if(search){ params.push(`%${search}%`); where+=` AND title ILIKE $${params.length}`; }
  const q=await pool.query(`SELECT slug,title,category,image_path,price_cents FROM products ${where} ORDER BY title ASC`, params);
  res.json(q.rows);
});
r.get("/blog", async (req,res)=>{
  const q=await pool.query("SELECT slug,title,created_at FROM blog_posts WHERE is_published=true ORDER BY created_at DESC LIMIT 50");
  res.json(q.rows);
});
r.get("/blog/:slug", async (req,res)=>{
  const q=await pool.query("SELECT slug,title,content_md,created_at FROM blog_posts WHERE slug=$1 AND is_published=true",[req.params.slug]);
  if(q.rowCount===0) return res.status(404).json({error:"Not found"});
  res.json(q.rows[0]);
});

r.get("/config", async (req,res)=>{
  const cats = await pool.query("SELECT slug,name_ro,name_en,sort_order FROM categories WHERE is_active=true ORDER BY sort_order ASC,name_ro ASC");
  const tech = await pool.query("SELECT id,code,name_ro,name_en,sort_order FROM techniques WHERE is_active=true ORDER BY sort_order ASC");
  const steps = await pool.query("SELECT * FROM technique_steps ORDER BY sort_order ASC, id ASC");
  const opts = await pool.query("SELECT * FROM technique_options WHERE is_active=true ORDER BY sort_order ASC, id ASC");
  res.json({categories: cats.rows, techniques: tech.rows, steps: steps.rows, options: opts.rows});
});


r.get("/fx", async (req,res)=>{
  // return rates as object: {RON:1, EUR:4.95, ...}
  const q = await pool.query("SELECT currency, ron_per_unit FROM fx_rates");
  const rates = {RON:1};
  q.rows.forEach(r=>{ rates[String(r.currency).toUpperCase()] = Number(r.ron_per_unit); });
  res.json({rates});
});
export default r;
