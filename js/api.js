(function(){
const API_BASE = (window.DVINART_API_BASE || "https://api.dvinart.com").replace(/\/$/,"");
async function req(path, opts={}){
  const r = await fetch(API_BASE + path, {credentials:"include", ...opts});
  const ct = r.headers.get("content-type")||"";
  const data = ct.includes("application/json") ? await r.json() : await r.text();
  if(!r.ok) throw new Error((data && data.error) ? data.error : "Request failed");
  return data;
}
window.DVINART_API = { base: API_BASE, req };
})();