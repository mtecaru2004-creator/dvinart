(function(){
  function getProductKey(){
    try{
      const saint = localStorage.getItem("selectedSaint");
      if(saint) return saint;
      const nameEl = document.getElementById("displaySaintName");
      if(nameEl && nameEl.textContent.trim()) return nameEl.textContent.trim();
    }catch{}
    return "";
  }

  function stars(r){
    const n = Number(r||0);
    let s="";
    for(let i=1;i<=5;i++) s += i<=n ? "★" : "☆";
    return s;
  }

  async function me(){
    try{ return await window.DVINART_API.req("/api/auth/me"); }catch{ return null; }
  }

  async function loadReviews(){
    const product = getProductKey();
    const mount = document.getElementById("reviewsSection");
    if(!mount || !product) return;
    try{
      const data = await window.DVINART_API.req("/api/reviews?product=" + encodeURIComponent(product));
      const list = mount.querySelector(".reviews-list");
      const summary = mount.querySelector(".reviews-summary");
      summary.textContent = data.count ? `${data.avg.toFixed(1)} / 5 (${data.count} review-uri)` : "Nu există review-uri încă.";
      list.innerHTML = "";
      data.items.forEach(it=>{
        const div=document.createElement("div");
        div.className="review-card";
        div.innerHTML = `
          <div class="review-top">
            <strong>${it.user_name || "Client"}</strong>
            <span class="review-stars">${stars(it.rating)}</span>
          </div>
          <div class="review-text">${it.review_text}</div>
          <div class="review-date">${new Date(it.created_at).toLocaleString()}</div>
        `;
        list.appendChild(div);
      });
    }catch(e){}
  }

  async function initReviewForm(){
    const mount = document.getElementById("reviewsSection");
    if(!mount) return;
    const user = await me();
    const formBox = mount.querySelector(".review-form-box");
    if(!formBox) return;

    if(!user){
      formBox.innerHTML = `<p style="opacity:.9">Pentru a lăsa un review, intră în cont.</p><a class="btn" href="login.html" style="display:inline-block;text-decoration:none">Login</a>`;
      return;
    }

    formBox.innerHTML = `
      <div class="review-form">
        <label>Rating</label>
        <select id="reviewRating">
          <option value="5">5 ★★★★★</option>
          <option value="4">4 ★★★★☆</option>
          <option value="3">3 ★★★☆☆</option>
          <option value="2">2 ★★☆☆☆</option>
          <option value="1">1 ★☆☆☆☆</option>
        </select>
        <label>Review</label>
        <textarea id="reviewText" placeholder="Scrie experiența ta..."></textarea>
        <button id="sendReview" class="btn" type="button">Trimite review</button>
        <p id="reviewMsg" style="margin-top:10px;opacity:.95"></p>
      </div>
    `;
    formBox.querySelector("#sendReview").onclick = async ()=>{
      const msg = formBox.querySelector("#reviewMsg");
      msg.textContent = "...";
      try{
        const product_key = getProductKey();
        const rating = Number(formBox.querySelector("#reviewRating").value);
        const review_text = formBox.querySelector("#reviewText").value.trim();
        await window.DVINART_API.req("/api/reviews",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body: JSON.stringify({product_key, rating, review_text})
        });
        msg.textContent = "Review trimis. Va apărea după aprobare.";
        formBox.querySelector("#reviewText").value = "";
      }catch(e){
        msg.textContent = e.message || "Eroare";
      }
    };
  }

  function ensureSection(){
    if(document.getElementById("reviewsSection")) return;
    const page = document.body;
    // prefer to insert before cart sidebar if exists
    const cart = document.querySelector(".cart-sidebar");
    const wrap = document.createElement("section");
    wrap.id = "reviewsSection";
    wrap.className = "reviews-section";
    wrap.innerHTML = `
      <h3>Review-uri clienți</h3>
      <div class="reviews-summary">Se încarcă...</div>
      <div class="reviews-list"></div>
      <div class="review-form-box" style="margin-top:18px"></div>
    `;
    if(cart && cart.parentNode){
      cart.parentNode.insertBefore(wrap, cart);
    }else{
      page.appendChild(wrap);
    }
  }

  document.addEventListener("DOMContentLoaded", async ()=>{
    const isSaint = /saint\.html$/i.test(location.pathname) || location.pathname.endsWith("/saint.html");
    const isConfig = /configurare\.html$/i.test(location.pathname) || location.pathname.endsWith("/configurare.html");
    if(!isSaint && !isConfig) return;
    ensureSection();
    await loadReviews();
    await initReviewForm();
  });
})();
