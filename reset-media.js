(() => {
 const page=document.getElementById("reset"), hero=document.getElementById("reset-stage");
 if(!page||!hero)return;
 const lab="https://tmoreno-01.github.io/thelab/reset/";
 const local="/test/media/reset/versions/v.02/";
 const names=["Patchwork Signals","Chromatic Inheritance","Residual Grammar","Grid Ecology","Signal Fracture","Living Syntax","Lattice Drift","Patch Relay","Signal Weather","Relay Spine","Cluster Grammar","Signal Weather","Coherent Weather","Relay Bloom","Quiet Pressure","Axial Drift","Fracture Atlas","Common Current","Autogenesis","Polyphony","Excitable Matter","Living Syntax II","Contact Grammar","Counterpoint","Continuum"];
 const layouts=["columns","strata","territories","continuous","woven","archipelago","faultline","monolith","register","crossroads","constellation","interlace"];
 const num=n=>String(n).padStart(3,"0");
 const newSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
 const pickLayout=()=>layouts[Math.floor(Math.random()*layouts.length)];
 const motion=matchMedia("(prefers-reduced-motion: reduce)");
 let selected=25, seed=newSeed(), layout=pickLayout(), frame=null, visible=false, manual=false, heroFull=false;
 const caption=page.querySelector("#reset-current"), seedLabel=page.querySelector("#reset-seed"), stageButton=page.querySelector("#reset-full"), studyButtons=page.querySelector("#reset-study-buttons");
 function source(n,s,l,preview=true,external=false){
  const root=external?lab+"versions/v.02/":local;
  const file=n<=12?"source":n<=15?"living":n<=18?"axial":n===19?"autogenesis":n<=22?"polyphony":"continuum";
  const args="study="+(n<=12?n+167:n)+"&seed="+s+"&layout="+encodeURIComponent(l)+(preview?"&preview=1":"");
  return root+file+".html"+(n>=19?"#":"?")+args;
 }
 function message(f,type,data){if(f?.contentWindow)f.contentWindow.postMessage({type,...data},location.origin);}
 function makeFrame(n,s,l,preview=true){
  const f=document.createElement("iframe");f.title="Reset "+num(n)+" — "+names[n-1];f.allowFullscreen=true;f.src=source(n,s,l,preview);return f;
 }
 const previews=Array.from(page.querySelectorAll(".reset-preview"));
 const ratios=new Map(previews.map(p=>[p,0]));
 function drop(p){const f=p.querySelector("iframe");if(f){message(f,"study-visibility",{visible:false});f.remove();}}
 function sync(){
  const on=!page.hidden&&!document.hidden;
  const playing=on&&(manual||!motion.matches)&&(visible||heroFull);
  if(playing&&!frame){frame=makeFrame(selected,seed,layout,!heroFull);hero.append(frame);frame.addEventListener("load",()=>{if(frame){message(frame,"study-visibility",{visible:!page.hidden&&!document.hidden});message(frame,"study-quality",{fullscreen:heroFull,full:heroFull});}});}
  if(frame){if(!on||(!visible&&!heroFull)){message(frame,"study-visibility",{visible:false});frame.remove();frame=null;}else message(frame,"study-visibility",{visible:playing});}
  const max=matchMedia("(max-width: 760px), (pointer: coarse)").matches?1:2;
  const slots=on&&!motion.matches&&!heroFull?previews.filter(p=>(ratios.get(p)||0)>.08).sort((a,b)=>ratios.get(b)-ratios.get(a)).slice(0,Math.max(0,max-(playing?1:0))):[];
  for(const p of previews){if(!slots.includes(p)){drop(p);continue;}if(!p.querySelector("iframe")){const n=Number(p.dataset.study),f=makeFrame(n,Number(p.dataset.seed),p.dataset.layout);p.append(f);f.addEventListener("load",()=>message(f,"study-visibility",{visible:true}));}}
 }
 function update(n,reseed=true,scroll=false){
  selected=n;if(reseed){seed=newSeed();layout=pickLayout();}if(frame){frame.remove();frame=null;}
  caption.textContent=num(n)+" — "+names[n-1];seedLabel.textContent="Seed "+seed;
  stageButton.href=source(n,seed,layout,false,true);
  for(const b of studyButtons.querySelectorAll("button"))b.setAttribute("aria-pressed",String(Number(b.dataset.study)===n));
  if(scroll)hero.scrollIntoView({behavior:motion.matches?"instant":"smooth",block:"start"});
  manual=true;sync();
 }
 for(let i=0;i<names.length;i++){
  const b=document.createElement("button");b.type="button";b.dataset.study=i+1;b.setAttribute("aria-pressed",String(i+1===selected));
  const k=document.createElement("span");k.textContent=num(i+1);const t=document.createElement("span");t.textContent=names[i];b.append(k,t);
  b.addEventListener("click",()=>update(i+1,true,true));studyButtons.append(b);
 }
 for(const p of previews){p.dataset.seed=newSeed();p.dataset.layout=pickLayout();const card=p.closest("figure");card.querySelector("button").addEventListener("click",()=>update(Number(p.dataset.study),true,true));}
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
 // Archive stays lightweight: the complete catalogue is fetched only when expanded.
 const archive=page.querySelector("#reset-archive"), search=page.querySelector("#reset-search"), rows=page.querySelector("#reset-archive-rows"), more=page.querySelector("#reset-more"), status=page.querySelector("#reset-archive-count");
 let data=null,limit=24,loading=false;
 function render(){if(!data)return;const term=search.value.trim().toLowerCase();const matches=data.filter(x=>(x.name+" round "+x.round).toLowerCase().includes(term));rows.replaceChildren();for(const x of matches.slice(0,limit)){const a=document.createElement("a");a.href=x.url;a.target="_blank";a.rel="noopener noreferrer";const title=document.createElement("span");title.textContent=x.name;const tag=document.createElement("span");tag.textContent="Round "+x.round+" ↗";a.append(title,tag);rows.append(a);}status.textContent=matches.length+" entries";more.hidden=matches.length<=limit;}
 archive.addEventListener("toggle",async()=>{if(!archive.open||data||loading)return;loading=true;status.textContent="Loading archive…";try{const r=await fetch("/test/media/reset/archive.json");if(!r.ok)throw Error();data=await r.json();render();}catch(_){status.textContent="Archive unavailable here — open the full lab archive below.";}finally{loading=false;}});
 search.addEventListener("input",()=>{limit=24;render();});more.addEventListener("click",()=>{limit+=24;render();});
 caption.textContent=num(selected)+" — "+names[selected-1];seedLabel.textContent="Seed "+seed;stageButton.href=source(selected,seed,layout,false,true);sync();
})();