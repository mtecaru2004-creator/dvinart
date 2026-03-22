import jwt from "jsonwebtoken";import {config} from "../config.js";
export function getUser(req){
  const token = req.cookies?.auth || "";
  if(!token) return null;
  try{ return jwt.verify(token, config.JWT_SECRET); }catch{ return null; }
}
export function requireAuth(req,res,next){
  const u=getUser(req); if(!u) return res.status(401).json({error:"Neautorizat"}); req.user=u; next();
}
export function requireAdmin(req,res,next){
  const u=getUser(req); if(!u||u.role!=="admin") return res.status(403).json({error:"Interzis"}); req.user=u; next();
}
