import express from "express";
import {pool} from "../db.js";
import {config} from "../config.js";
import {requireAdmin} from "../middleware/auth.js";
import {sendOrderStatusEmails, ALLOWED_ORDER_STATUSES} from "../services/order_status_email.js";

const r=express.Router();

async function ensure(){
  await pool.query(`CREATE TABLE IF NOT EXISTS users(
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer',
    is_verified BOOLEAN NOT NULL DEFAULT false,
    verify_token TEXT,
    reset_token TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
  );`);

  await pool.query(`CREATE TABLE IF NOT EXISTS fx_rates(
    currency TEXT PRIMARY KEY,
    ron_per_unit NUMERIC NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS categories(
    id SERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name_ro TEXT NOT NULL,
    name_en TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true
  );`);

  await pool.query(`CREATE TABLE IF NOT EXISTS techniques(
    id SERIAL PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,   -- pictata | printata | mixta
    name_ro TEXT NOT NULL,
    name_en TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true
  );`);

  await pool.query(`CREATE TABLE IF NOT EXISTS technique_steps(
    id SERIAL PRIMARY KEY,
    technique_id INTEGER NOT NULL REFERENCES techniques(id) ON DELETE CASCADE,
    step_key TEXT NOT NULL,      -- support | background | filigree | size | frame | giftbox | etc
    label_ro TEXT NOT NULL,
    label_en TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );`);

  await pool.query(`CREATE TABLE IF NOT EXISTS technique_options(
    id SERIAL PRIMARY KEY,
    step_id INTEGER NOT NULL REFERENCES technique_steps(id) ON DELETE CASCADE,
    value_key TEXT NOT NULL,
    label_ro TEXT NOT NULL,
    label_en TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    parent_value_key TEXT        -- pentru sub-opțiuni condiționate
  );`);

  await pool.query(`CREATE TABLE IF NOT EXISTS reviews(
    id SERIAL PRIMARY KEY,
    product_key TEXT NOT NULL,
    user_email TEXT NOT NULL,
    user_name TEXT,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT NOT NULL,
    is_approved BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(product_key, user_email)
  );`);

  await pool.query(`CREATE TABLE IF NOT EXISTS products(
    id SERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    image_path TEXT,
    price_cents INTEGER NOT NULL DEFAULT 10000,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
  );`);

  await pool.query(`CREATE TABLE IF NOT EXISTS blog_posts(
    id SERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    content_md TEXT NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
  );`);

  await pool.query(`CREATE TABLE IF NOT EXISTS orders(
    id SERIAL PRIMARY KEY,
    status TEXT NOT NULL DEFAULT 'CREATED',
    payment_status TEXT NOT NULL DEFAULT 'UNPAID',
    currency TEXT NOT NULL DEFAULT 'RON',
    total_cents INTEGER NOT NULL DEFAULT 0,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    address_line1 TEXT,
    city TEXT,
    country TEXT DEFAULT 'RO',
    stripe_session_id TEXT,
    stripe_payment_intent TEXT,
    awb_number TEXT,
    invoice_number TEXT,
    invoice_pdf_url TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
  );`);

  await pool.query(`CREATE TABLE IF NOT EXISTS order_items(
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id TEXT,
    product_title TEXT NOT NULL,
    technique TEXT NOT NULL,
    options_json JSONB NOT NULL,
    size_cm TEXT,
    qty INTEGER NOT NULL DEFAULT 1,
    unit_price_cents INTEGER NOT NULL DEFAULT 0
  );`);
}
ensure();
// seed fx rates
(async ()=>{
  try{
    const c = await pool.query("SELECT COUNT(*)::int AS n FROM fx_rates");
    if((c.rows[0]?.n||0)===0){
      await pool.query("INSERT INTO fx_rates(currency, ron_per_unit) VALUES ('EUR',$1),('USD',$2),('GBP',$3) ON CONFLICT(currency) DO NOTHING", [config.FX_EUR_RON, config.FX_USD_RON, config.FX_GBP_RON]);
    }
  }catch(e){}
})();

r.use(requireAdmin);

// products
r.get("/products", async (req,res)=>{
  const q=await pool.query("SELECT * FROM products ORDER BY created_at DESC");
  res.json(q.rows);
});
r.post("/products", async (req,res)=>{
  const {slug,title,category,price_cents,image_path}=req.body||{};
  const q=await pool.query("INSERT INTO products(slug,title,category,price_cents,image_path) VALUES($1,$2,$3,$4,$5) RETURNING *",
    [slug,title,category,price_cents||10000,image_path||null]);
  res.json(q.rows[0]);
});
r.patch("/products/:id", async (req,res)=>{
  const id=Number(req.params.id);
  const fields=req.body||{};
  const allowed=["slug","title","category","price_cents","image_path","is_active"];
  const sets=[]; const vals=[]; let i=1;
  for(const k of allowed){ if(k in fields){ sets.push(`${k}=$${i++}`); vals.push(fields[k]); } }
  if(!sets.length) return res.status(400).json({error:"No fields"});
  vals.push(id);
  const q=await pool.query(`UPDATE products SET ${sets.join(",")} WHERE id=$${i} RETURNING *`, vals);
  res.json(q.rows[0]);
});

// blog
r.get("/blog", async (req,res)=>{
  const q=await pool.query("SELECT * FROM blog_posts ORDER BY created_at DESC");
  res.json(q.rows);
});
r.post("/blog", async (req,res)=>{
  const {slug,title,content_md,is_published}=req.body||{};
  const q=await pool.query("INSERT INTO blog_posts(slug,title,content_md,is_published) VALUES($1,$2,$3,$4) RETURNING *",
    [slug,title,content_md,!!is_published]);
  res.json(q.rows[0]);
});

// orders
r.get("/orders", async (req,res)=>{
  const q=await pool.query("SELECT * FROM orders ORDER BY created_at DESC LIMIT 200");
  res.json(q.rows);
});
r.patch("/orders/:id", async (req,res)=>{
  const id=Number(req.params.id);
  const {status}=req.body||{};
  if(!status || !ALLOWED_ORDER_STATUSES.includes(status)){
    return res.status(400).json({error:`Status invalid. Permise: ${ALLOWED_ORDER_STATUSES.join(", ")}`});
  }
  const q=await pool.query("UPDATE orders SET status=$1 WHERE id=$2 RETURNING *",[status,id]);
  const order=q.rows[0];
  // Email automat client + admin
  await sendOrderStatusEmails({order, newStatus: status});
  res.json(order);
});

export default r;


// ===== Categories CRUD =====
r.get("/categories", async (req,res)=>{
  const q=await pool.query("SELECT * FROM categories ORDER BY sort_order ASC, name_ro ASC");
  res.json(q.rows);
});

r.post("/categories", async (req,res)=>{
  const {slug,name_ro,name_en,sort_order,is_active}=req.body||{};
  const q=await pool.query(
    "INSERT INTO categories(slug,name_ro,name_en,sort_order,is_active) VALUES($1,$2,$3,$4,$5) RETURNING *",
    [slug,name_ro,name_en,sort_order||0, is_active!==false]
  );
  res.json(q.rows[0]);
});

r.patch("/categories/:id", async (req,res)=>{
  const id=Number(req.params.id);
  const fields=req.body||{};
  const allowed=["slug","name_ro","name_en","sort_order","is_active"];
  const sets=[]; const vals=[]; let i=1;
  for(const k of allowed){ if(k in fields){ sets.push(`${k}=$${i++}`); vals.push(fields[k]); } }
  if(!sets.length) return res.status(400).json({error:"No fields"});
  vals.push(id);
  const q=await pool.query(`UPDATE categories SET ${sets.join(",")} WHERE id=$${i} RETURNING *`, vals);
  res.json(q.rows[0]);
});

// ===== Techniques/Steps/Options =====
r.get("/techniques", async (req,res)=>{
  const q=await pool.query("SELECT * FROM techniques ORDER BY sort_order ASC, name_ro ASC");
  res.json(q.rows);
});

r.post("/techniques", async (req,res)=>{
  const {code,name_ro,name_en,sort_order,is_active}=req.body||{};
  const q=await pool.query(
    "INSERT INTO techniques(code,name_ro,name_en,sort_order,is_active) VALUES($1,$2,$3,$4,$5) RETURNING *",
    [code,name_ro,name_en,sort_order||0,is_active!==false]
  );
  res.json(q.rows[0]);
});

r.patch("/techniques/:id", async (req,res)=>{
  const id=Number(req.params.id);
  const fields=req.body||{};
  const allowed=["code","name_ro","name_en","sort_order","is_active"];
  const sets=[]; const vals=[]; let i=1;
  for(const k of allowed){ if(k in fields){ sets.push(`${k}=$${i++}`); vals.push(fields[k]); } }
  if(!sets.length) return res.status(400).json({error:"No fields"});
  vals.push(id);
  const q=await pool.query(`UPDATE techniques SET ${sets.join(",")} WHERE id=$${i} RETURNING *`, vals);
  res.json(q.rows[0]);
});

r.get("/techniques/:id/steps", async (req,res)=>{
  const techId=Number(req.params.id);
  const q=await pool.query("SELECT * FROM technique_steps WHERE technique_id=$1 ORDER BY sort_order ASC, id ASC",[techId]);
  res.json(q.rows);
});

r.post("/techniques/:id/steps", async (req,res)=>{
  const techId=Number(req.params.id);
  const {step_key,label_ro,label_en,sort_order}=req.body||{};
  const q=await pool.query(
    "INSERT INTO technique_steps(technique_id,step_key,label_ro,label_en,sort_order) VALUES($1,$2,$3,$4,$5) RETURNING *",
    [techId,step_key,label_ro,label_en,sort_order||0]
  );
  res.json(q.rows[0]);
});

r.patch("/steps/:id", async (req,res)=>{
  const id=Number(req.params.id);
  const fields=req.body||{};
  const allowed=["step_key","label_ro","label_en","sort_order"];
  const sets=[]; const vals=[]; let i=1;
  for(const k of allowed){ if(k in fields){ sets.push(`${k}=$${i++}`); vals.push(fields[k]); } }
  if(!sets.length) return res.status(400).json({error:"No fields"});
  vals.push(id);
  const q=await pool.query(`UPDATE technique_steps SET ${sets.join(",")} WHERE id=$${i} RETURNING *`, vals);
  res.json(q.rows[0]);
});

r.get("/steps/:id/options", async (req,res)=>{
  const stepId=Number(req.params.id);
  const q=await pool.query("SELECT * FROM technique_options WHERE step_id=$1 ORDER BY sort_order ASC, id ASC",[stepId]);
  res.json(q.rows);
});

r.post("/steps/:id/options", async (req,res)=>{
  const stepId=Number(req.params.id);
  const {value_key,label_ro,label_en,sort_order,is_active,parent_value_key}=req.body||{};
  const q=await pool.query(
    "INSERT INTO technique_options(step_id,value_key,label_ro,label_en,sort_order,is_active,parent_value_key) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *",
    [stepId,value_key,label_ro,label_en,sort_order||0,is_active!==false,parent_value_key||null]
  );
  res.json(q.rows[0]);
});

r.patch("/options/:id", async (req,res)=>{
  const id=Number(req.params.id);
  const fields=req.body||{};
  const allowed=["value_key","label_ro","label_en","sort_order","is_active","parent_value_key"];
  const sets=[]; const vals=[]; let i=1;
  for(const k of allowed){ if(k in fields){ sets.push(`${k}=$${i++}`); vals.push(fields[k]); } }
  if(!sets.length) return res.status(400).json({error:"No fields"});
  vals.push(id);
  const q=await pool.query(`UPDATE technique_options SET ${sets.join(",")} WHERE id=$${i} RETURNING *`, vals);
  res.json(q.rows[0]);
});


// ===== FX rates (RON per 1 unit) =====
r.get("/fx", async (req,res)=>{
  const q=await pool.query("SELECT currency, ron_per_unit FROM fx_rates ORDER BY currency ASC");
  res.json(q.rows);
});
r.post("/fx", async (req,res)=>{
  const {currency, ron_per_unit}=req.body||{};
  if(!currency||!ron_per_unit) return res.status(400).json({error:"currency + ron_per_unit required"});
  await pool.query(
    "INSERT INTO fx_rates(currency, ron_per_unit) VALUES($1,$2) ON CONFLICT(currency) DO UPDATE SET ron_per_unit=EXCLUDED.ron_per_unit, updated_at=NOW()",
    [String(currency).toUpperCase(), Number(ron_per_unit)]
  );
  const q=await pool.query("SELECT currency, ron_per_unit FROM fx_rates ORDER BY currency ASC");
  res.json(q.rows);
});


// ===== Blog update/delete =====
r.patch("/blog/:id", async (req,res)=>{
  const id=Number(req.params.id);
  const fields=req.body||{};
  const allowed=["slug","title","content_md","is_published"];
  const sets=[]; const vals=[]; let i=1;
  for(const k of allowed){ if(k in fields){ sets.push(`${k}=$${i++}`); vals.push(fields[k]); } }
  if(!sets.length) return res.status(400).json({error:"No fields"});
  vals.push(id);
  const q=await pool.query(`UPDATE blog_posts SET ${sets.join(",")} WHERE id=$${i} RETURNING *`, vals);
  res.json(q.rows[0]);
});
r.delete("/blog/:id", async (req,res)=>{
  const id=Number(req.params.id);
  await pool.query("DELETE FROM blog_posts WHERE id=$1",[id]);
  res.json({ok:true});
});

r.delete("/products/:id", async (req,res)=>{
  const id=Number(req.params.id);
  await pool.query("DELETE FROM products WHERE id=$1",[id]);
  res.json({ok:true});
});


// ===== Reviews moderation =====
r.get("/reviews", async (req,res)=>{
  const q = await pool.query("SELECT * FROM reviews ORDER BY created_at DESC LIMIT 300");
  res.json(q.rows);
});

r.patch("/reviews/:id", async (req,res)=>{
  const id = Number(req.params.id);
  const fields = req.body || {};
  const allowed = ["rating","review_text","is_approved","user_name"];
  const sets=[]; const vals=[]; let i=1;
  for(const k of allowed){ if(k in fields){ sets.push(`${k}=$${i++}`); vals.push(fields[k]); } }
  if(!sets.length) return res.status(400).json({error:"No fields"});
  vals.push(id);
  const q = await pool.query(`UPDATE reviews SET ${sets.join(",")} WHERE id=$${i} RETURNING *`, vals);
  res.json(q.rows[0]);
});

r.delete("/reviews/:id", async (req,res)=>{
  const id = Number(req.params.id);
  await pool.query("DELETE FROM reviews WHERE id=$1",[id]);
  res.json({ok:true});
});
