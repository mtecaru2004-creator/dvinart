(function(){
const KEY="dvinart_music";
function ready(fn){ if(document.readyState!=="loading") fn(); else document.addEventListener("DOMContentLoaded",fn); }
ready(()=>{
  let audio = document.getElementById("bg-audio");
  if(!audio){
    audio = document.createElement("audio");
    audio.id="bg-audio";
    audio.loop=true;
    audio.preload="none";
    const src=document.createElement("source");
    src.src="audio/background.mp3";
    src.type="audio/mpeg";
    audio.appendChild(src);
    document.body.appendChild(audio);
  }
  let btn = document.getElementById("audio-toggle");
  if(!btn){
    btn=document.createElement("button");
    btn.id="audio-toggle";
    btn.type="button";
    btn.className="audio-toggle";
    btn.textContent="♫";
    document.body.appendChild(btn);
  }
  function set(on){
    localStorage.setItem(KEY, on?"on":"off");
    if(on){
      audio.volume=0.30;
      audio.play().catch(()=>{});
      btn.classList.add("on");
      btn.title="Oprește muzica";
    }else{
      audio.pause();
      btn.classList.remove("on");
      btn.title="Pornește muzica";
    }
  }
  set((localStorage.getItem(KEY)||"off")==="on");
  btn.addEventListener("click", ()=> set(!(localStorage.getItem(KEY)==="on")));
});
})();