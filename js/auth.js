(function(){
async function me(){
  try{ return await DVINART_API.req("/api/auth/me"); }catch{ return null; }
}
async function init(){
  const user = await me();
  const link = document.getElementById("accountLink");
  if(link){
    link.textContent = user ? (user.role==="admin" ? "Admin" : "Cont") : "Login";
    link.href = user ? (user.role==="admin" ? "admin/index.html" : "cont.html") : "login.html";
  }
}
document.addEventListener("DOMContentLoaded", init);
})();