(() => {
 const section=document.getElementById("neural");if(!section)return;
 const videos=[...section.querySelectorAll("video.neural-video")];
 const reduced=matchMedia("(prefers-reduced-motion: reduce)"), small=matchMedia("(max-width:760px),(pointer:coarse)");
 const ratios=new Map(videos.map(v=>[v,0])), active=new Set(), failed=new WeakSet(), positions=new WeakMap();
 let preferred=null;
 function attach(v){
   if(v.hasAttribute("src")||failed.has(v))return;
   v.preload="metadata";v.src=v.dataset.source;v.load();
 }
 function release(v){
   if(Number.isFinite(v.currentTime)&&v.currentTime>0)positions.set(v,v.currentTime);
   v.pause();if(v.hasAttribute("src")){v.removeAttribute("src");v.load();}failed.delete(v);
 }
 for(const v of videos){
   v.defaultMuted=v.muted=true;v.playsInline=true;
   v.addEventListener("loadedmetadata",()=>{const t=positions.get(v);if(Number.isFinite(t)&&t<v.duration)try{v.currentTime=t}catch(_){}});
   v.addEventListener("error",()=>{if(!v.hasAttribute("src"))return;failed.add(v);active.delete(v);});
   v.addEventListener("pointerdown",()=>{if(section.hidden)return;preferred=v;if(failed.has(v)){failed.delete(v);v.removeAttribute("src");}attach(v);sync(false);});
   v.addEventListener("play",()=>{if(!active.has(v)){preferred=v;sync(false);}});
 }
 function sync(autoplay=true){
   if(section.hidden){preferred=null;active.clear();videos.forEach(release);return;}
   if(preferred&&(ratios.get(preferred)||0)<.05)preferred=null;
   const visible=document.hidden?[]:videos.filter(v=>(ratios.get(v)||0)>.08&&!failed.has(v));
   visible.sort((a,b)=>a===preferred?-1:b===preferred?1:ratios.get(b)-ratios.get(a));
   const next=new Set(visible.slice(0,small.matches?2:4));
   for(const v of videos){
     if((ratios.get(v)||0)>0)attach(v);
     if(!next.has(v)){if(active.has(v))v.pause();active.delete(v);continue;}
     if(!active.has(v)){active.add(v);if(autoplay&&!reduced.matches)v.play().catch(()=>{});}
   }
 }
 function measure(){for(const v of videos){const r=v.getBoundingClientRect();ratios.set(v,r.height?Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(0,r.top))/r.height:0);}sync();}
 if("IntersectionObserver" in window){const io=new IntersectionObserver(es=>{for(const e of es)ratios.set(e.target,e.intersectionRatio);sync();},{threshold:[0,.05,.1,.25,.5,.75,1]});videos.forEach(v=>io.observe(v));}
 else window.addEventListener("scroll",measure,{passive:true});
 window.addEventListener("lifeafterlogic:route-change",()=>requestAnimationFrame(measure));document.addEventListener("visibilitychange",()=>sync());small.addEventListener?.("change",()=>sync());reduced.addEventListener?.("change",()=>{active.clear();if(reduced.matches)videos.forEach(v=>v.pause());sync();});measure();
})();