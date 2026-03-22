(function(){
const LS="dvinart_currency";
const SUPPORTED=["RON","EUR","USD","GBP"];
let rates = {RON:1, EUR:4.95, USD:4.55, GBP:5.75}; // fallback RON per 1 unit
function get(){ return (localStorage.getItem(LS)||"RON").toUpperCase(); }
function set(cur){ cur=(cur||"RON").toUpperCase(); if(!SUPPORTED.includes(cur)) cur="RON"; localStorage.setItem(LS,cur); syncUI(); }
function ronTo(cur, ron){ cur=cur.toUpperCase(); if(cur==="RON") return ron; const r=rates[cur]||rates.EUR||5; return ron / r; }
function format(cur, amount){ // amount in that currency
  const sym = cur==="EUR"?"€":cur==="USD"?"$":cur==="GBP"?"£":"RON";
  const v = Number(amount||0);
  return (cur==="RON") ? `${v.toFixed(2)} RON` : `${sym}${v.toFixed(2)} ${cur}`;
}
function formatRon(ron){ const cur=get(); return format(cur, ronTo(cur, Number(ron||0))); }
async function loadFx(){
  try{
    const r = await fetch((window.DVINART_API?.base||"https://api.dvinart.com") + "/api/catalog/fx", {credentials:"include"});
    if(!r.ok) return;
    const data = await r.json();
    if(data?.rates){ rates = {...rates, ...data.rates}; }
  }catch{}
}
function syncUI(){
  const sel=document.getElementById("currencySelect");
  if(sel){ sel.value=get(); sel.onchange = ()=> set(sel.value); }
}
window.DVINART_CURRENCY = { get, set, SUPPORTED, loadFx, formatRon, ronTo, format, rates: ()=>rates };
document.addEventListener("DOMContentLoaded", async ()=>{ await loadFx(); syncUI(); });
})();