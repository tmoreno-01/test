(() => {
 const section=document.getElementById("neural");if(!section)return;
 const videos=[...section.querySelectorAll("video.neural-video")];
 const reduced=matchMedia("(prefers-reduced-motion: reduce)"), small=matchMedia("(max-width:760px),(pointer:coarse)");
 const ratios=new Map(videos.map(v=>[v,0])), active=new Set(), failed=new WeakSet(), positions=new WeakMap();
 let preferred=null, manifest={}, ready=!small.matches;
 const mobileFailed=new WeakSet(), fullscreen=new Set(), releaseTimers=new Map();
 const mobileBase="/test/media/mobile-v1/";
 const getMobileManifest=()=>window.__lalMobileManifest||(window.__lalMobileManifest=fetch(mobileBase+"manifest.json",{signal:typeof AbortSignal!=="undefined"&&AbortSignal.timeout?AbortSignal.timeout(1600):undefined}).then(r=>r.ok?r.json():{}).catch(()=>({})));
 if(small.matches)getMobileManifest().then(m=>{manifest=m;ready=true;measure();});
 function source(v){const file=manifest[v.dataset.source]?.file;return small.matches&&!mobileFailed.has(v)?(v.dataset.mobile||(file?mobileBase+file:v.dataset.source)):v.dataset.source;}
 function isFull(v){return fullscreen.has(v)||document.fullscreenElement===v||document.pictureInPictureElement===v;}
 function cancelRelease(v){if(releaseTimers.has(v)){clearTimeout(releaseTimers.get(v));releaseTimers.delete(v);}}
 function attach(v){
   if(v.hasAttribute("src")||failed.has(v))return;
   v.preload="metadata";v.src=source(v);v.load();
 }
 function release(v){
   cancelRelease(v);
   if(Number.isFinite(v.currentTime)&&v.currentTime>0)positions.set(v,v.currentTime);
   v.pause();if(v.hasAttribute("src")){v.removeAttribute("src");v.load();}failed.delete(v);
 }
 for(const v of videos){
   v.defaultMuted=v.muted=true;v.playsInline=true;
   v.addEventListener("loadedmetadata",()=>{const t=positions.get(v);if(Number.isFinite(t)&&t<v.duration)try{v.currentTime=t}catch(_){}});
   v.addEventListener("error",()=>{if(!v.hasAttribute("src"))return;if(v.src!==new URL(v.dataset.source,location.href).href&&!mobileFailed.has(v)){mobileFailed.add(v);v.removeAttribute("src");attach(v);if(active.has(v)&&!reduced.matches)v.play().catch(()=>{});return;}failed.add(v);active.delete(v);});
   v.addEventListener("pointerdown",()=>{if(section.hidden)return;preferred=v;if(failed.has(v)){failed.delete(v);v.removeAttribute("src");}attach(v);sync(false);});
   v.addEventListener("webkitbeginfullscreen",()=>{fullscreen.add(v);cancelRelease(v);sync();});
   v.addEventListener("webkitendfullscreen",()=>{fullscreen.delete(v);measure();});
   v.addEventListener("enterpictureinpicture",()=>{fullscreen.add(v);cancelRelease(v);sync();});
   v.addEventListener("leavepictureinpicture",()=>{fullscreen.delete(v);measure();});
   v.addEventListener("play",()=>{if(!active.has(v)){preferred=v;sync(false);}});
 }
 function sync(autoplay=true){
   if(section.hidden){preferred=null;active.clear();videos.forEach(release);return;}
   if(!ready)return;
   if(preferred&&(ratios.get(preferred)||0)<.05&&!isFull(preferred))preferred=null;
   const visible=videos.filter(v=>(isFull(v)||(!document.hidden&&(ratios.get(v)||0)>.08))&&!failed.has(v));
   const hero=document.getElementById("neural-hero-film");visible.sort((a,b)=>Number(isFull(b))-Number(isFull(a))||Number(b===preferred)-Number(a===preferred)||Number(b===hero)-Number(a===hero)||ratios.get(b)-ratios.get(a));
   const next=new Set(visible.slice(0,small.matches?2:4));
   for(const v of videos){
     if(!next.has(v)){if(active.has(v))v.pause();active.delete(v);if(v.hasAttribute("src")&&!isFull(v)&&(document.hidden||(ratios.get(v)||0)===0)&&!releaseTimers.has(v))releaseTimers.set(v,setTimeout(()=>{releaseTimers.delete(v);if(!isFull(v)&&(document.hidden||(ratios.get(v)||0)===0))release(v);},12000));continue;}
     cancelRelease(v);attach(v);
     if(!active.has(v)){active.add(v);if(autoplay&&!reduced.matches)v.play().catch(()=>{});}
   }
 }
 function measure(){for(const v of videos){const r=v.getBoundingClientRect();ratios.set(v,r.height?Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(0,r.top))/r.height:0);}sync();}
 if("IntersectionObserver" in window){const io=new IntersectionObserver(es=>{for(const e of es)ratios.set(e.target,e.intersectionRatio);sync();},{threshold:[0,.05,.1,.25,.5,.75,1]});videos.forEach(v=>io.observe(v));}
 else window.addEventListener("scroll",measure,{passive:true});
 window.addEventListener("lifeafterlogic:route-change",()=>requestAnimationFrame(measure));document.addEventListener("visibilitychange",()=>sync());document.addEventListener("fullscreenchange",measure);small.addEventListener?.("change",()=>{if(small.matches)getMobileManifest().then(m=>{manifest=m;ready=true;measure();});else{ready=true;measure();}});reduced.addEventListener?.("change",()=>{active.clear();if(reduced.matches)videos.forEach(v=>v.pause());sync();});measure();
})();