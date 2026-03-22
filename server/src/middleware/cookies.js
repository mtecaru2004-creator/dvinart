export function cookieParser(req,res,next){
  const h=req.headers.cookie||""; const out={};
  h.split(";").map(s=>s.trim()).filter(Boolean).forEach(p=>{const i=p.indexOf("="); if(i>0){out[p.slice(0,i)]=decodeURIComponent(p.slice(i+1));}});
  req.cookies=out; next();
}
