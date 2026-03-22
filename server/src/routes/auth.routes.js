import express from "express";
import passport from "passport";
import {Strategy as GoogleStrategy} from "passport-google-oauth20";
import {Strategy as FacebookStrategy} from "passport-facebook";import bcrypt from "bcrypt";import jwt from "jsonwebtoken";
import {pool} from "../db.js";import {config} from "../config.js";import {sendMail} from "../services/email.js";
import {getUser, requireAuth} from "../middleware/auth.js";
import crypto from "crypto";

const r=express.Router();

async function ensureTables(){
  await pool.query(`CREATE TABLE IF NOT EXISTS users(
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    role TEXT NOT NULL DEFAULT 'customer',
    is_verified BOOLEAN NOT NULL DEFAULT false,
    verify_token TEXT,
    reset_token TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
  );`);
}
ensureTables();

// migrations for oauth columns
(async ()=>{
  try{
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS oauth_provider TEXT");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS oauth_id TEXT");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name TEXT");
    await pool.query("ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL");
  }catch(e){}
})();


function setAuthCookie(res, payload){
  const token=jwt.sign(payload, config.JWT_SECRET, {expiresIn:"14d"});
  const parts=[`auth=${encodeURIComponent(token)}`,"Path=/","HttpOnly","SameSite=None","Secure"];
  if(config.COOKIE_DOMAIN) parts.push(`Domain=${config.COOKIE_DOMAIN}`);
  res.setHeader("Set-Cookie", parts.join("; "));
}

r.post("/register", async (req,res)=>{
  const {email,password}=req.body||{};
  if(!email||!password||password.length<8) return res.status(400).json({error:"Date invalide"});
  const hash=await bcrypt.hash(password, 12);
  const verify_token=cryptoRandom();
  try{
    const q=await pool.query("INSERT INTO users(email,password_hash,verify_token) VALUES($1,$2,$3) RETURNING id,email,role,is_verified",[email.toLowerCase(),hash,verify_token]);
    const link = `${config.FRONTEND_ORIGIN}/verify.html?token=${verify_token}`;
    await sendMail({to:email,subject:"Confirmare cont Dvinart",html:`<p>Confirmă contul: <a href="${link}">${link}</a></p>`});
    res.json({ok:true});
  }catch(e){
    res.status(400).json({error:"Email deja folosit"});
  }
});

r.post("/verify", async (req,res)=>{
  const {token}=req.body||{};
  if(!token) return res.status(400).json({error:"Token lipsă"});
  const q=await pool.query("UPDATE users SET is_verified=true, verify_token=NULL WHERE verify_token=$1 RETURNING id,email,role,is_verified",[token]);
  if(q.rowCount===0) return res.status(400).json({error:"Token invalid"});
  setAuthCookie(res, {id:q.rows[0].id,email:q.rows[0].email,role:q.rows[0].role});
  res.json({ok:true});
});

r.post("/login", async (req,res)=>{
  const {email,password}=req.body||{};
  const q=await pool.query("SELECT id,email,password_hash,role,is_verified FROM users WHERE email=$1",[email?.toLowerCase()]);
  if(q.rowCount===0) return res.status(400).json({error:"Email/parolă greșite"});
  const u=q.rows[0];
  if(!u.password_hash){ return res.status(400).json({error:"Acest cont a fost creat cu Google/Facebook. Folosește butonul social."}); }
  const ok=await bcrypt.compare(password||"", u.password_hash);
  if(!ok) return res.status(400).json({error:"Email/parolă greșite"});
  if(!u.is_verified) return res.status(403).json({error:"Confirmă emailul înainte"});
  setAuthCookie(res, {id:u.id,email:u.email,role:u.role});
  res.json({ok:true});
});

r.post("/logout",(req,res)=>{
  const parts=[`auth=`,"Path=/","HttpOnly","SameSite=None","Secure","Max-Age=0"];
  if(config.COOKIE_DOMAIN) parts.push(`Domain=${config.COOKIE_DOMAIN}`);
  res.setHeader("Set-Cookie", parts.join("; "));
  res.json({ok:true});
});

r.get("/me",(req,res)=>{
  const u=getUser(req);
  if(!u) return res.json(null);
  res.json(u);
});

r.post("/reset/request", async (req,res)=>{
  const {email}=req.body||{};
  const reset_token=cryptoRandom();
  await pool.query("UPDATE users SET reset_token=$1 WHERE email=$2",[reset_token, email?.toLowerCase()]);
  const link = `${config.FRONTEND_ORIGIN}/reset.html?token=${reset_token}`;
  await sendMail({to:email,subject:"Resetare parolă Dvinart",html:`<p>Reset: <a href="${link}">${link}</a></p>`});
  res.json({ok:true});
});

r.post("/reset/confirm", async (req,res)=>{
  const {token,newPassword}=req.body||{};
  if(!token||!newPassword||newPassword.length<8) return res.status(400).json({error:"Date invalide"});
  const hash=await bcrypt.hash(newPassword, 12);
  const q=await pool.query("UPDATE users SET password_hash=$1, reset_token=NULL WHERE reset_token=$2 RETURNING id,email,role,is_verified",[hash,token]);
  if(q.rowCount===0) return res.status(400).json({error:"Token invalid"});
  setAuthCookie(res, {id:q.rows[0].id,email:q.rows[0].email,role:q.rows[0].role});
  res.json({ok:true});
});

function cryptoRandom(){ return crypto.randomBytes(16).toString("hex"); }


// OAuth Strategies (Google/Facebook)
function initOAuth(){
  if(config.OAUTH_GOOGLE_CLIENT_ID && config.OAUTH_GOOGLE_CLIENT_SECRET){
    passport.use(new GoogleStrategy({
      clientID: config.OAUTH_GOOGLE_CLIENT_ID,
      clientSecret: config.OAUTH_GOOGLE_CLIENT_SECRET,
      callbackURL: config.SITE_URL + "/api/auth/oauth/google/callback"
    }, async (accessToken, refreshToken, profile, done)=>{
      try{
        const email = (profile.emails && profile.emails[0]?.value) ? profile.emails[0].value.toLowerCase() : null;
        if(!email) return done(null, false);
        const existing = await pool.query("SELECT id,email,role FROM users WHERE email=$1",[email]);
        let user;
        if(existing.rowCount){
          user = existing.rows[0];
          await pool.query("UPDATE users SET is_verified=true, oauth_provider='google', oauth_id=$1, full_name=$2 WHERE id=$3",
            [profile.id, profile.displayName||null, user.id]);
        }else{
          const ins = await pool.query("INSERT INTO users(email,password_hash,role,is_verified,oauth_provider,oauth_id,full_name) VALUES($1,$2,'customer',true,'google',$3,$4) RETURNING id,email,role",
            [email, null, profile.id, profile.displayName||null]);
          user = ins.rows[0];
        }
        return done(null, user);
      }catch(e){ return done(e); }
    }));
  }

  if(config.OAUTH_FACEBOOK_APP_ID && config.OAUTH_FACEBOOK_APP_SECRET){
    passport.use(new FacebookStrategy({
      clientID: config.OAUTH_FACEBOOK_APP_ID,
      clientSecret: config.OAUTH_FACEBOOK_APP_SECRET,
      callbackURL: config.SITE_URL + "/api/auth/oauth/facebook/callback",
      profileFields: ["id","displayName","emails"]
    }, async (accessToken, refreshToken, profile, done)=>{
      try{
        const email = (profile.emails && profile.emails[0]?.value) ? profile.emails[0].value.toLowerCase() : null;
        if(!email) return done(null, false);
        const existing = await pool.query("SELECT id,email,role FROM users WHERE email=$1",[email]);
        let user;
        if(existing.rowCount){
          user = existing.rows[0];
          await pool.query("UPDATE users SET is_verified=true, oauth_provider='facebook', oauth_id=$1, full_name=$2 WHERE id=$3",
            [profile.id, profile.displayName||null, user.id]);
        }else{
          const ins = await pool.query("INSERT INTO users(email,password_hash,role,is_verified,oauth_provider,oauth_id,full_name) VALUES($1,$2,'customer',true,'facebook',$3,$4) RETURNING id,email,role",
            [email, null, profile.id, profile.displayName||null]);
          user = ins.rows[0];
        }
        return done(null, user);
      }catch(e){ return done(e); }
    }));
  }
}
initOAuth();

// OAuth routes
r.get("/oauth/google", passport.authenticate("google", { scope: ["profile","email"], session: false }));
r.get("/oauth/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: config.FRONTEND_ORIGIN + "/login.html?err=oauth" }),
  (req,res)=>{
    const u=req.user;
    setAuthCookie(res, {id:u.id,email:u.email,role:u.role});
    res.redirect(config.FRONTEND_ORIGIN + "/cont.html");
  }
);

r.get("/oauth/facebook", passport.authenticate("facebook", { scope: ["email"], session: false }));
r.get("/oauth/facebook/callback",
  passport.authenticate("facebook", { session: false, failureRedirect: config.FRONTEND_ORIGIN + "/login.html?err=oauth" }),
  (req,res)=>{
    const u=req.user;
    setAuthCookie(res, {id:u.id,email:u.email,role:u.role});
    res.redirect(config.FRONTEND_ORIGIN + "/cont.html");
  }
);


export default r;
