(function(){
const KEY="cookie_consent";
function chosen(){ return localStorage.getItem(KEY); }
function set(v){ localStorage.setItem(KEY,v); document.getElementById("cookieBanner")?.remove(); }
function render(){
  if(chosen()) return;
  const div=document.createElement("div");
  div.id="cookieBanner";
  div.style.cssText="position:fixed;left:14px;right:14px;bottom:14px;z-index:5000;max-width:980px;margin:0 auto;padding:14px;border-radius:14px;background:rgba(0,0,0,.78);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(10px);";
  div.innerHTML = `
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between">
      <div style="flex:1 1 520px;opacity:.95">
        <strong>Cookies</strong>
        <div style="margin-top:6px">Folosim cookie-uri necesare pentru funcționarea site-ului. Poți accepta sau refuza.</div>
        <div style="margin-top:6px;font-size:.9rem">
          <a href="cookie-policy.html" style="color:#D4AF37">Cookie Policy</a>
          <span style="opacity:.7"> • </span>
          <a href="privacy-policy.html" style="color:#D4AF37">Privacy Policy</a>
        </div>
      </div>
      <div style="display:flex;gap:10px">
        <button id="cReject" class="btn" style="background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.18)">Refuz</button>
        <button id="cAccept" class="btn">Accept</button>
      </div>
    </div>`;
  document.body.appendChild(div);
  document.getElementById("cReject").onclick=()=>set("rejected");
  document.getElementById("cAccept").onclick=()=>set("accepted");
}
document.addEventListener("DOMContentLoaded", render);
})();