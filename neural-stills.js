(() => {
 const section=document.getElementById("neural");if(!section)return;
 const images=[...section.querySelectorAll("img[data-film-still]")];
 const small=matchMedia("(max-width:760px),(pointer:coarse)").matches;
 const queue=[],pending=new Set();let busy=false;
 const fallbackPositions={highercar:.61,underground:.57,highstreet:.67,citydreamer:.48,sidetrack:.72};
 function event(v,name,start,ms=12000){
  return new Promise((resolve,reject)=>{
   const cleanup=()=>{clearTimeout(timer);v.removeEventListener(name,ok);v.removeEventListener("error",bad)};
   const ok=()=>{cleanup();resolve()};const bad=()=>{cleanup();reject(new Error(name+" unavailable"))};
   const timer=setTimeout(bad,ms);
   v.addEventListener(name,ok,{once:true});v.addEventListener("error",bad,{once:true});
   try{start()}catch(e){cleanup();reject(e)}
  });
 }
 function dispose(v){v.pause();v.removeAttribute("src");v.load()}
 async function load(src,cors){
  const v=document.createElement("video");v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload="auto";
  if(cors)v.crossOrigin="anonymous";
  try{await event(v,"loadeddata",()=>{v.src=src;v.load()});if(!Number.isFinite(v.duration)||v.duration<=0)throw Error("invalid duration");return v;}catch(e){dispose(v);throw e}
 }
 async function seek(v,t){
  t=Math.min(v.duration-.05,Math.max(.02,t));
  if(Math.abs(v.currentTime-t)<.015&&v.readyState>=2)return;
  await event(v,"seeked",()=>{v.currentTime=t},6000);
 }
 function difference(a,b){let d=0;for(let i=0;i<a.length;i+=4)d+=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);return d/(a.length/4*3)}
 function quality(a,w,h){
  let sum=0,sq=0,edge=0,n=0;
  const l=i=>.299*a[i]+.587*a[i+1]+.114*a[i+2];
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4,z=l(i);sum+=z;sq+=z*z;edge+=Math.abs(z-l(i+4))+Math.abs(z-l(i+w*4));n++}
  const mean=sum/n,contrast=Math.sqrt(Math.max(0,sq/n-mean*mean));
  return {edge:edge/n,contrast,mean};
 }
 async function selectFrame(v,img){
  const c=document.createElement("canvas");c.width=96;c.height=160;const ctx=c.getContext("2d",{willReadFrequently:true});
  const frames=[];
  for(let i=0;i<15;i++){
   if(section.hidden)throw Error("route hidden");
   const t=v.duration*(.1+i*.8/14);await seek(v,t);
   ctx.drawImage(v,0,0,96,160);const a=ctx.getImageData(0,0,96,160).data;
   frames.push({t,a,q:quality(a,96,160)});
  }
  let best=null;
  for(let i=1;i<frames.length-1;i++){
   const f=frames[i],before=frames[i-1],after=frames[i+1];
   const movement=(difference(f.a,before.a)+difference(f.a,after.a))*.5;
   const transformation=difference(before.a,after.a);
   const novelty=difference(f.a,frames[0].a);
   const q=f.q;
   // Prioritise motion and visual mutation, with a light preference for detail.
   const score=movement*1.7+transformation*.9+novelty*.25+q.edge*.45+q.contrast*.12-(q.mean<25?30:0);
   if(!best||score>best.score)best={t:f.t,score};
  }
  if(!best)throw Error("No frame selected");
  await seek(v,best.t);
  const full=document.createElement("canvas"),scale=Math.min(1,1600/v.videoHeight);
  full.width=Math.round(v.videoWidth*scale);full.height=Math.round(v.videoHeight*scale);
  full.getContext("2d").drawImage(v,0,0,full.width,full.height);
  const blob=await new Promise(resolve=>full.toBlob(resolve,"image/webp",.94));
  if(!blob)throw Error("Frame export unavailable");
  img.src=URL.createObjectURL(blob);img.dataset.frameTime=best.t.toFixed(2);img.dataset.frameSource="motion-selected";
 }
 function showPaused(v,img){
  v.className="film-frame-fallback";v.tabIndex=0;v.setAttribute("role","button");v.setAttribute("aria-label",img.alt);v.controls=false;
  img.style.visibility="hidden";img.tabIndex=-1;img.setAttribute("aria-hidden","true");img.after(v);
  const open=()=>{
   const dialog=document.createElement("dialog");dialog.className="film-frame-dialog";
   const close=document.createElement("button");close.type="button";close.textContent="×";close.setAttribute("aria-label","Close image");
   document.body.append(dialog);dialog.append(v,close);v.classList.remove("film-frame-fallback");
   close.onclick=()=>dialog.close();v.onclick=()=>dialog.close();
   const onRoute=()=>dialog.close();window.addEventListener("lifeafterlogic:route-change",onRoute);
   dialog.addEventListener("close",()=>{window.removeEventListener("lifeafterlogic:route-change",onRoute);img.after(v);v.classList.add("film-frame-fallback");v.onclick=open;dialog.remove()},{once:true});
   dialog.showModal();
  };
  v.onclick=open;v.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}};
 }
 async function process(img){
  const key=img.dataset.filmStill;
  const film=[...section.querySelectorAll("video.neural-video")].find(v=>v.dataset.source?.endsWith("/"+key+"-web.mp4"));
  if(!film)return;
  const sources=[...new Set([small?film.dataset.mobile:film.dataset.source,small?film.dataset.source:film.dataset.mobile].filter(Boolean))];
  for(const src of sources){
   let v;
   try{v=await load(src,true);await selectFrame(v,img);dispose(v);return}catch(e){if(v)dispose(v);if(section.hidden)return}
  }
  // Non-CORS video can still show a genuine paused film frame, even when pixels cannot be analysed.
  for(const src of sources){
   let v;
   try{v=await load(src,false);await seek(v,v.duration*(fallbackPositions[key]||.6));if(section.hidden){dispose(v);return}showPaused(v,img);img.dataset.frameSource="paused-film";return}catch(e){if(v)dispose(v)}
  }
 }
 async function pump(){
  if(busy||section.hidden||document.hidden)return;
  busy=true;
  try{while(queue.length&&!section.hidden&&!document.hidden){const img=queue.shift();try{await process(img)}catch(_){}finally{pending.delete(img)}}}finally{busy=false}
 }
 function enqueue(img){if(img.dataset.frameSource||pending.has(img))return;pending.add(img);queue.push(img);pump()}
 if("IntersectionObserver" in window){const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting&&!section.hidden)enqueue(e.target)},{rootMargin:"180px"});images.forEach(i=>io.observe(i));}
 else images.forEach(enqueue);
 window.addEventListener("lifeafterlogic:route-change",pump);document.addEventListener("visibilitychange",pump);
})();