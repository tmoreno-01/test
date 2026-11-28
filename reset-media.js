(() => {
 const page=document.getElementById("reset"), hero=document.getElementById("reset-stage");
 if(!page||!hero)return;
 const lab="https://tmoreno-01.github.io/thelab/reset/";
 const local="/test/media/reset/versions/v.02/";
 const names=["Patchwork Signals","Chromatic Inheritance","Residual Grammar","Grid Ecology","Signal Fracture","Living Syntax","Lattice Drift","Patch Relay","Signal Weather","Relay Spine","Cluster Grammar","Signal Weather","Coherent Weather","Relay Bloom","Quiet Pressure","Axial Drift","Fracture Atlas","Common Current","Autogenesis","Polyphony","Excitable Matter","Living Syntax II","Contact Grammar","Counterpoint","Continuum"];
 const layouts=["columns","strata","territories","continuous","woven","archipelago","faultline","monolith","register","crossroads","constellation","interlace"];
 const newSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
 const pickLayout=()=>layouts[Math.floor(Math.random()*layouts.length)];
 const motion=matchMedia("(prefers-reduced-motion: reduce)");
 let selected=25, seed=newSeed(), layout=pickLayout(), frame=null, visible=false, manual=false, heroFull=false;
 const caption=page.querySelector("#reset-current"), stageButton=page.querySelector("#reset-full");
 function source(n,s,l,preview=true,external=false){
  const root=external?lab+"versions/v.02/":local;
  const file=n<=12?"source":n<=15?"living":n<=18?"axial":n===19?"autogenesis":n<=22?"polyphony":"continuum";
  const args="study="+(n<=12?n+167:n)+"&seed="+s+"&layout="+encodeURIComponent(l)+(preview?"&preview=1":"");
  return root+file+".html"+(n>=19?"#":"?")+args;
 }
 function message(f,type,data){if(f?.contentWindow)f.contentWindow.postMessage({type,...data},location.origin);}
 function makeFrame(n,s,l,preview=true){
  const f=document.createElement("iframe");f.title="Reset — "+names[n-1];f.allowFullscreen=true;f.src=source(n,s,l,preview);return f;
 }
 const previews=Array.from(page.querySelectorAll(".reset-preview"));
 const ratios=new Map(previews.map(p=>[p,0]));
 function drop(p){const f=p.querySelector("iframe");if(f){message(f,"study-visibility",{visible:false});f.remove();}}
 function sync(){
  const on=!page.hidden&&!document.hidden;
  const playing=on&&(manual||!motion.matches)&&(visible||heroFull);
  if(playing&&!frame){frame=makeFrame(selected,seed,layout,!heroFull);hero.append(frame);frame.addEventListener("load",()=>{if(frame){message(frame,"study-visibility",{visible:!page.hidden&&!document.hidden});message(frame,"study-quality",{fullscreen:heroFull,full:heroFull});}});}
  if(frame){if(!on||(!visible&&!heroFull)){message(frame,"study-visibility",{visible:false});frame.remove();frame=null;}else message(frame,"study-visibility",{visible:playing});}
  const max=matchMedia("(max-width: 760px), (pointer: coarse)").matches?1:3;
  const slots=on&&!motion.matches&&!heroFull?previews.filter(p=>(ratios.get(p)||0)>.08).sort((a,b)=>ratios.get(b)-ratios.get(a)).slice(0,Math.max(0,max-(playing?1:0))):[];
  for(const p of previews){if(!slots.includes(p)){drop(p);continue;}if(!p.querySelector("iframe")){const n=Number(p.dataset.study),f=makeFrame(n,Number(p.dataset.seed),p.dataset.layout);p.append(f);f.addEventListener("load",()=>message(f,"study-visibility",{visible:true}));}}
 }
 function update(n,reseed=true,scroll=false){
  selected=n;if(reseed){seed=newSeed();layout=pickLayout();}if(frame){frame.remove();frame=null;}
  caption.textContent=names[n-1];
  stageButton.href=source(n,seed,layout,false,true);
  if(scroll)hero.scrollIntoView({behavior:motion.matches?"instant":"smooth",block:"start"});
  manual=true;sync();
 }
 for(const p of previews){p.dataset.seed=newSeed();p.dataset.layout=pickLayout();const card=p.closest("figure");const open=()=>update(Number(p.dataset.study),true,true);card.querySelector("button").addEventListener("click",open);p.addEventListener("click",open);}
 page.querySelector("#reset-reseed").addEventListener("click",()=>update(selected,true,false));
 page.querySelector("#reset-play").addEventListener("click",()=>{manual=true;sync();});
 stageButton.addEventListener("click",async e=>{
  if(!hero.requestFullscreen)return;
  e.preventDefault();manual=true;
  try{await hero.requestFullscreen();}catch(_){window.open(stageButton.href,"_blank","noopener");}
 });
 document.addEventListener("fullscreenchange",()=>{heroFull=document.fullscreenElement===hero;if(frame)message(frame,"study-quality",{fullscreen:heroFull,full:heroFull});sync();});
 if("IntersectionObserver" in window){
  const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.target===hero)visible=e.isIntersecting;else ratios.set(e.target,e.intersectionRatio);}sync();},{threshold:[0,.08,.2,.5,.8,1]});io.observe(hero);previews.forEach(p=>io.observe(p));
 }else{visible=true;sync();}
 document.addEventListener("visibilitychange",sync);window.addEventListener("lifeafterlogic:route-change",sync);motion.addEventListener?.("change",sync);window.addEventListener("resize",sync,{passive:true});
 caption.textContent=names[selected-1];stageButton.href=source(selected,seed,layout,false,true);sync();
})();