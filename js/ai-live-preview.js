(function(){
let t=null;
async function requestPreview(opts){
  try{
    const host = window.DVINART_API?.base || "https://api.dvinart.com";
    const mode = opts.mode || "catalog";
    const payload = {
      mode,
      imagePath: opts.imagePath,
      uploadPath: opts.uploadPath,
      options: opts.options
    };
    const r = await fetch(host + "/api/ai/preview",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      credentials:"include",
      body: JSON.stringify(payload)
    });
    const data = await r.json();
    if(!r.ok) throw new Error(data.error||"AI error");
    return data.pngBase64;
  }catch(e){
    console.warn(e);
    return null;
  }
}

function getCatalogImagePath(){
  // from localStorage set by script.js: selectedImagePath
  return localStorage.getItem("selectedImagePath") || localStorage.getItem("dvinart_selected_image") || "";
}

function collectOptions(){
  const dyn = document.getElementById("dynamicFields");
  const out = {};
  if(dyn){
    dyn.querySelectorAll("select,input").forEach(el=>{
      const id = el.id || el.name;
      if(!id) return;
      out[id] = el.type==="checkbox" ? el.checked : el.value;
    });
  }
  // normalize keys used by server prompt
  return {
    technique: localStorage.getItem("selectedTechnique") || out.technique || out.tech || "",
    support: out.support || out.suport || "",
    background: out.background || out.fundal || "",
    filigree: out.filigree || out.filigram || "",
    frameType: out.frame || out.rama || out.frameType || "",
    colors: out.colors || out.culori || "",
    size_cm: out.size || out.dimensiune || out.size_cm || ""
  };
}

function bindLivePreview(){
  const img = document.getElementById("configImg") || document.getElementById("previewImg");
  if(!img) return;

  const indicator = document.createElement("div");
  indicator.style.cssText="margin-top:10px;opacity:.85";
  indicator.id="aiStatus";
  img.parentElement?.appendChild(indicator);

  async function run(){
    const imagePath = getCatalogImagePath();
    if(!imagePath) return;
    indicator.textContent="Generez preview AI...";
    const b64 = await requestPreview({mode:"catalog", imagePath, options: collectOptions()});
    if(b64){
      img.src = "data:image/png;base64," + b64;
      indicator.textContent="Preview AI (orientativ)";
    }else{
      indicator.textContent="";
    }
  }

  function schedule(){
    clearTimeout(t);
    t=setTimeout(run, 900);
  }

  document.addEventListener("change", (e)=>{
    if(e.target.closest("#dynamicFields")) schedule();
  });
  document.addEventListener("input", (e)=>{
    if(e.target.closest("#dynamicFields")) schedule();
  });

  // initial
  schedule();
}

document.addEventListener("DOMContentLoaded", bindLivePreview);
})();