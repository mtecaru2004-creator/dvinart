(function(){
async function load(){
  const host = window.DVINART_API?.base || "https://api.dvinart.com";
  try{
    const r = await fetch(host + "/api/catalog/blog");
    if(!r.ok) return;
    const posts = await r.json();
    const app = document.getElementById("blogList") || document.getElementById("app") || document.body;
    if(!posts.length) return;
    const box=document.createElement("div");
    box.className="glass-card";
    box.innerHTML="<h3>Noutăți</h3>";
    posts.forEach(p=>{
      const a=document.createElement("a");
      a.href = `blog.html?post=${encodeURIComponent(p.slug)}`;
      a.style.color="#D4AF37";
      a.style.display="block";
      a.style.margin="6px 0";
      a.textContent = p.title;
      box.appendChild(a);
    });
    app.prepend(box);

    const slug = new URLSearchParams(location.search).get("post");
    if(slug){
      const r2 = await fetch(host + "/api/catalog/blog/" + encodeURIComponent(slug));
      if(r2.ok){
        const post = await r2.json();
        const content=document.createElement("div");
        content.className="glass-card";
        content.style.marginTop="12px";
        content.innerHTML = `<h2>${post.title}</h2><div style="white-space:pre-wrap;opacity:.95">${post.content_md}</div>`;
        app.appendChild(content);
      }
    }
  }catch{}
}
document.addEventListener("DOMContentLoaded", load);
})();