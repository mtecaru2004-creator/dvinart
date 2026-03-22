import express from "express";import {pool} from "../db.js";import {config} from "../config.js";
const r=express.Router();
r.get("/robots.txt",(req,res)=>{
  res.type("text/plain").send(`User-agent: *\nAllow: /\nSitemap: https://dvinart.com/sitemap.xml\n`);
});
r.get("/sitemap.xml", async (req,res)=>{
  const baseUrl="https://dvinart.com";
  const urls=[`${baseUrl}/`,`${baseUrl}/sfinti.html`];
  const prod=await pool.query("SELECT slug FROM products WHERE is_active=true");
  const blog=await pool.query("SELECT slug FROM blog_posts WHERE is_published=true");
  const items=[];
  items.push(`<url><loc>${baseUrl}/</loc></url>`);
  items.push(`<url><loc>${baseUrl}/blog.html</loc></url>`);
  for(const p of prod.rows){ items.push(`<url><loc>${baseUrl}/saint.html?product=${encodeURIComponent(p.slug)}</loc></url>`); }
  for(const b of blog.rows){ items.push(`<url><loc>${baseUrl}/blog.html?post=${encodeURIComponent(b.slug)}</loc></url>`); }
  const xml=`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items.join("")}</urlset>`;
  res.type("application/xml").send(xml);
});
export default r;
