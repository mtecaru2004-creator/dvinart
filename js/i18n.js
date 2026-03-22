(function(){
const LS="dvinart_lang";
const dicts = {
  ro: {
    "nav.home":"Acasă","nav.saints":"Sfinți","nav.theotokos":"Maica Domnului","nav.christ":"Iisus Hristos",
    "nav.feasts":"Praznice","nav.biblical":"Scene Biblice","nav.request":"Cerere Icoană","nav.about":"Despre",
    "nav.blog":"Blog","nav.account":"Cont",
    "auth.email":"Email","auth.password":"Parolă","auth.login":"Autentificare","auth.create":"Creează cont",
    "auth.or":"sau","auth.forgot":"Ai uitat parola?"
  },
  en: {
    "nav.home":"Home","nav.saints":"Saints","nav.theotokos":"Theotokos","nav.christ":"Jesus Christ",
    "nav.feasts":"Feasts","nav.biblical":"Biblical Scenes","nav.request":"Icon Request","nav.about":"About",
    "nav.blog":"Blog","nav.account":"Account",
    "auth.email":"Email","auth.password":"Password","auth.login":"Login","auth.create":"Create account",
    "auth.or":"or","auth.forgot":"Forgot password?"
  }
};
function detect(){
  const lang=(navigator.language||"").toLowerCase();
  return lang.startsWith("en") ? "en" : "ro";
}
function get(){ return (localStorage.getItem(LS) || detect()); }
function set(lang){ lang = (lang||"ro").toLowerCase(); if(!dicts[lang]) lang="ro"; localStorage.setItem(LS,lang); apply(lang); syncUI(); }
function apply(lang){
  const d=dicts[lang];
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const k=el.getAttribute("data-i18n");
    if(d[k]) el.textContent=d[k];
  });
  document.documentElement.lang = lang;
}
function syncUI(){
  const sel=document.getElementById("langSelect");
  if(sel){ sel.value=get(); sel.onchange = ()=> set(sel.value); }
}
window.DVINART_I18N = {get,set,apply};
document.addEventListener("DOMContentLoaded", ()=>{ set(get()); });
})();