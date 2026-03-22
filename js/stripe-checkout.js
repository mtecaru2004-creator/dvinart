(function(){
function getCart(){
  try{ return JSON.parse(localStorage.getItem("dvinart_cart")||"[]"); }catch{ return []; }
}
function toItems(cart){
  // convert local cart items (RON prices) to API payload
  return cart.map(it=>({
    product_id: it.id || it.slug || null,
    product_title: it.name || it.title || "Produs",
    technique: it.tech || "pictata",
    options: {
      support: it.support, background: it.background, filigree: it.filigree,
      frameType: it.frame, glass: it.glass, giftBox: it.gift
    },
    size_cm: it.size || null,
    qty: Number(it.qty||1),
    unit_price_ron: Number(it.price||0) // RON
  }));
}
async function start(){
  const btn = document.getElementById("payBtn");
  if(!btn) return;
  btn.onclick = async ()=>{
    btn.disabled=true;
    btn.textContent="...";
    try{
      const cart=getCart();
      if(!cart.length) throw new Error("Coș gol");
      const customer = {
        customer_name: (document.getElementById("customerName")?.value||"").trim(),
        email: (document.getElementById("customerEmail")?.value||"").trim(),
        phone: (document.getElementById("customerPhone")?.value||"").trim(),
        address_line1: (document.getElementById("customerAddress")?.value||"").trim(),
        city: (document.getElementById("customerCity")?.value||"").trim(),
        country: (document.getElementById("customerCountry")?.value||"RO").trim()
      };
      if(!customer.customer_name||!customer.email) throw new Error("Completează nume + email");
      const currency = window.DVINART_CURRENCY?.get ? window.DVINART_CURRENCY.get() : "RON";
      const items = toItems(cart);
      const {orderId} = await DVINART_API.req("/api/orders",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({customer, currency, items})
      });
      const {url} = await DVINART_API.req("/api/payments/checkout-session",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({orderId})
      });
      location.href = url;
    }catch(e){
      alert(e.message||"Eroare");
      btn.disabled=false;
      btn.textContent="Plătește cu cardul";
    }
  };
}
document.addEventListener("DOMContentLoaded", start);
})();