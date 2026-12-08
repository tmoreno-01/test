import { nativeFullscreenElement,requestNativeFullscreen,exitNativeFullscreen } from './artwork-fullscreen.js?v=1';
(() => {
 const page=document.getElementById('reset'),hero=document.getElementById('reset-stage');
 if(!page||!hero||page.dataset.finalMounted)return;page.dataset.finalMounted='1';
 const local='/test/media/reset/versions/v.06/final.html',previewLocal=local;
 const layouts=['columns','strata','territories','continuous','woven','archipelago','faultline','monolith','register','crossroads','constellation','interlace','cantilever','offset-register','nested-core','tributaries','asymmetric-loom','open-court','longitudinal','chambers','split-axis','keystone','orthogonal-delta','counterweight','stepped-court','broken-register','nested-bands','asymmetric-crossing','buttress','braided-spines','inset-chambers','offset-courtyard','staggered-terraces','split-cantilever','faulted-spines','offset-atria','unequal-register','interlocked-courts'];
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),fresh=()=>crypto.getRandomValues(new Uint32Array(1))[0],pick=()=>layouts[Math.floor(Math.random()*layouts.length)];
 const source=(seed,layout,preview=true,panorama=false)=>(preview?previewLocal:local)+(panorama?'?v=superwide-25-1&superwide=1&pixel=large&pixelDensity=25':'')+'#seed='+seed+(layout?'&layout='+encodeURIComponent(layout):'')+(preview?'&preview=1':'');
 const link=page.querySelector('#reset-full'),reseed=page.querySelector('#reset-reseed'),fullLabel=link.querySelector('.contact-label');
 // The panoramic variation is inserted by the shared module so every route has identical markup.
 const grid=page.querySelector('.reset-previews');
 const panoramaFigure=document.createElement('figure');
 panoramaFigure.className='reset-superwide-figure';
 panoramaFigure.innerHTML='<div class="reset-preview reset-superwide" data-superwide="1" data-density="25" aria-label="RESET — superwide 4:1 variation"></div><figcaption><button class="contact-link" type="button" aria-label="Fullscreen variation 03"><span class="contact-label">03</span><svg class="contact-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" focusable="false"><path d="M3 13 13 3M3 3h10v10"/></svg></button></figcaption>';
 grid.append(panoramaFigure);
 const panorama=panoramaFigure.querySelector('.reset-preview');
 const panoramaStyle=document.createElement('style');
 panoramaStyle.textContent='#reset .reset-previews .reset-superwide-figure{grid-column:1/-1;width:100%;min-width:0}#reset .reset-previews .reset-superwide{aspect-ratio:4/1;width:100%;background:#050505}#reset .reset-superwide iframe{image-rendering:pixelated}';
 document.head.append(panoramaStyle);
 const previews=[...page.querySelectorAll('.reset-preview')],ratios=new Map(previews.map(p=>[p,0]));
 let seed=fresh(),layout=pick(),frame=null,visible=false,full=false,active=null,variationFrame=null,stillFrame=null,cssFull=false,restoreStyle=null,oldOverflow='';
 let heroReady=false,warmFrame=null,warmTimer=0,warmScheduled=false;
 const usedSeeds=new Set([seed]),usedLayouts=new Set([layout]);
 for(const p of previews){
   let s,l;do{s=fresh();}while(usedSeeds.has(s));usedSeeds.add(s);
   do{l=pick();}while(usedLayouts.has(l));usedLayouts.add(l);
   p.dataset.seed=String(s);p.dataset.layout=p===panorama?'':l;
   const poster=p.querySelector('img');if(poster)poster.loading='eager';
 }
 const overlay=document.createElement('div');
 overlay.setAttribute('aria-label','Fullscreen RESET variation');overlay.hidden=true;
 overlay.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2147483646;background:#050505;cursor:zoom-out;overflow:hidden;';
 document.body.append(overlay);
 const exitSurface=document.createElement('button');
 exitSurface.type='button';exitSurface.setAttribute('aria-label','Enter fullscreen');
 exitSurface.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:10;background:transparent;border:0;cursor:zoom-in;touch-action:manipulation;';
 exitSurface.hidden=false;
 hero.append(exitSurface);
 function message(f,type,data){if(f?.contentWindow)f.contentWindow.postMessage({type,...data},location.origin);}
 function makeFrame(s,l,preview=true,panorama=false){const f=document.createElement('iframe');f.title=panorama?'RESET — superwide 4:1 evolutionary composition':'RESET — live evolutionary composition';f.allowFullscreen=true;f.src=source(s,l,preview,panorama);return f;}
 function heroOn(){return !page.hidden&&!document.hidden&&(visible||full)&&(!active||active===hero);}
 function mount(){if(frame)return;const f=makeFrame(seed,layout,false);frame=f;f.addEventListener('load',()=>{if(frame===f){const back=f.contentDocument?.getElementById('back');if(back)back.hidden=true;message(f,'study-visibility',{visible:heroOn()});message(f,'study-quality',{fullscreen:full,full});}});hero.append(f);}
 function previewOn(p){return !page.hidden&&!document.hidden&&!active&&(ratios.get(p)||0)>.08;}
 function canWarm(){return heroReady&&!page.hidden&&!document.hidden&&!active&&!warmFrame;}
 function finishWarm(f){if(warmFrame!==f)return;clearTimeout(warmTimer);warmTimer=0;warmFrame=null;queueWarm();}
 function queueWarm(){
   if(warmScheduled||!canWarm()||previews.every(p=>p.querySelector('iframe')||p.dataset.warmFailed||(p===panorama&&!previewOn(p))))return;
   warmScheduled=true;
   // Let the hero settle first; prepare one variation at a time, even before it enters the viewport.
   setTimeout(()=>{warmScheduled=false;if(!canWarm())return;
     const missing=previews.filter(p=>!p.querySelector('iframe')&&!p.dataset.warmFailed&&(p!==panorama||previewOn(p)));
     const p=missing.find(previewOn)||missing[0];if(!p)return;
     const f=makeFrame(Number(p.dataset.seed),p.dataset.layout,true,p===panorama);warmFrame=f;
     f.addEventListener('load',()=>{if(f.isConnected)message(f,'study-visibility',{visible:previewOn(p)});});
     f.addEventListener('error',()=>{p.dataset.warmFailed='1';f.remove();finishWarm(f);},{once:true});
     warmTimer=setTimeout(()=>{if(warmFrame!==f)return;console.warn('RESET preview startup timed out; preserving its poster');f.remove();p.dataset.warmFailed='1';finishWarm(f);},45000);
     p.append(f);
   },80);
 }
 window.addEventListener('message',e=>{
   if(e.origin!==location.origin||!['reset-first-frame','reset-preview-failed'].includes(e.data?.type))return;
   if(frame?.contentWindow===e.source){if(e.data.type==='reset-first-frame'){heroReady=true;frame.classList.add('is-ready');message(frame,'study-visibility',{visible:heroOn()});queueWarm();}else console.warn('RESET v.06 main artwork startup failed');return;}
   const p=previews.find(p=>p.querySelector('iframe')?.contentWindow===e.source);if(!p)return;
   const f=p.querySelector('iframe');
   if(e.data.type==='reset-first-frame'){f.classList.add('is-ready');message(f,'study-visibility',{visible:previewOn(p)});}
   else{p.dataset.warmFailed='1';f.remove();}
   finishWarm(f);
 });
 function sync(){
   if(page.hidden&&active){closeFullscreen();return;}
   const playing=heroOn();
   message(variationFrame,'study-visibility',{visible:!!active&&active===overlay&&!document.hidden&&!page.hidden});
   if(!page.hidden&&!document.hidden&&!active)mount();
   // Retain the actual ecosystem when off-screen; only a deliberate reseed destroys it.
   message(frame,'study-visibility',{visible:playing});
   // Retain each live ecosystem; offscreen frames remain paused.
   for(const p of previews)message(p.querySelector('iframe'),'study-visibility',{visible:previewOn(p)});
   queueWarm();
 }
 function update(s,l){seed=s;layout=l;heroReady=false;if(frame){frame.remove();frame=null;}link.href=source(seed,layout,false);sync();}
 function finishFullscreen(){
   if(!active)return;
   const target=active;active=null;full=false;cssFull=false;target.classList.remove('artwork-reset-fullscreen');
   if(restoreStyle!==null){if(restoreStyle)target.setAttribute('style',restoreStyle);else target.removeAttribute('style');restoreStyle=null;}
   document.documentElement.style.overflow=oldOverflow;
   exitSurface.setAttribute('aria-label','Enter fullscreen');exitSurface.style.cursor='zoom-in';
   if(target===overlay){variationFrame?.remove();variationFrame=null;stillFrame?.remove();stillFrame=null;overlay.hidden=true;}
   message(frame,'study-quality',{fullscreen:false,full:false});
   fullLabel.textContent='Fullscreen';sync();
 }
 async function closeFullscreen(){
   if(!active)return;
   if(nativeFullscreenElement()===active){await exitNativeFullscreen();if(nativeFullscreenElement()===active)return;}
   finishFullscreen();
 }
 async function openFullscreen(target,p,still){
   if(active){await closeFullscreen();return;}
   active=target;full=target===hero;target.classList.add('artwork-reset-fullscreen');
   oldOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
   if(full){mount();exitSurface.setAttribute('aria-label','Exit fullscreen');exitSurface.style.cursor='zoom-out';fullLabel.textContent='Exit fullscreen';}
   else{
     overlay.hidden=false;
     if(still){stillFrame=document.createElement('img');stillFrame.src=still;stillFrame.alt='RESET selected state';stillFrame.style.cssText='display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated;pointer-events:none;';overlay.append(stillFrame);}else{
     const f=makeFrame(Number(p.dataset.seed),p.dataset.layout,false,p===panorama);
     f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;';
     variationFrame=f;
     f.addEventListener('load',()=>{if(variationFrame!==f)return;const back=f.contentDocument?.getElementById('back');if(back)back.hidden=true;message(f,'study-quality',{fullscreen:true,full:true});message(f,'study-visibility',{visible:active===overlay&&!document.hidden&&!page.hidden});});
     overlay.append(f);
     }
   }
   sync();message(frame,'study-quality',{fullscreen:full,full});
   if(await requestNativeFullscreen(target))return;
   if(active!==target)return;
   // In-page fullscreen for browsers without the native API (including iPhone).
   cssFull=true;
   if(target===hero){restoreStyle=target.getAttribute('style')||'';Object.assign(target.style,{position:'fixed',inset:'0',width:'100%',height:'100%',maxWidth:'none',aspectRatio:'auto',zIndex:'2147483646',margin:'0',background:'#050505'});}
 }
 for(const p of previews){
   const card=p.closest('figure'),button=card.querySelector('button'),open=()=>openFullscreen(overlay,p);
   button.setAttribute('aria-label','Fullscreen variation '+button.querySelector('.contact-label').textContent.trim());
   button.addEventListener('click',open);p.addEventListener('click',open);
 }
 reseed.addEventListener('click',()=>update(fresh(),pick()));
 link.addEventListener('click',e=>{e.preventDefault();openFullscreen(hero);});
 exitSurface.addEventListener('click',e=>{e.stopPropagation();if(active===hero)closeFullscreen();else if(!active)openFullscreen(hero);});
 overlay.addEventListener('click',closeFullscreen);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active&&cssFull)closeFullscreen();});
 const onFullscreenChange=()=>{if(active&&!nativeFullscreenElement()&&!cssFull)finishFullscreen();};
 document.addEventListener('fullscreenchange',onFullscreenChange);
 document.addEventListener('webkitfullscreenchange',onFullscreenChange);
 if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.target===hero)visible=e.isIntersecting;else ratios.set(e.target,e.intersectionRatio);}sync();},{threshold:[0,.08,.18,.4,.7,1]});io.observe(hero);previews.forEach(p=>io.observe(p));}else{const measure=()=>{for(const p of [hero,...previews]){const r=p.getBoundingClientRect(),area=Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0))*Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0)),ratio=r.width*r.height?area/(r.width*r.height):0;if(p===hero)visible=ratio>0;else ratios.set(p,ratio);}sync();};window.addEventListener('scroll',measure,{passive:true});window.addEventListener('resize',measure,{passive:true});measure();}
 // Selected states and genuine engine excerpts, separate from random live previews.
 const process=page.querySelector('.study-process');
 if(process){
   const style=document.createElement('style');
   style.textContent=`
   #reset .reset-selected{margin-top:clamp(42px,6vw,94px)}
   #reset .reset-selected h2{font-weight:400;letter-spacing:-.045em;margin:0 0 18px}
   #reset .reset-still-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));grid-template-rows:31cqw 25cqw;gap:var(--tile-gap,12px)}
   #reset .reset-still-grid figure{margin:0;min-width:0;min-height:0;overflow:hidden;background:#050505}
   #reset .reset-still-grid figure:nth-child(1){grid-column:span 8}
   #reset .reset-still-grid figure:nth-child(2){grid-column:span 4}
   #reset .reset-still-grid figure:nth-child(n+3){grid-column:span 4}
   #reset .reset-still-grid button{display:block;width:100%;height:100%;padding:0;border:0;background:#050505;cursor:zoom-in;overflow:hidden}
   #reset .reset-still-grid img{display:block;width:100%;height:100%;object-fit:cover;image-rendering:pixelated}
   @media(max-width:600px){
     #reset .reset-still-grid{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:55cqw 56cqw 48cqw}
     #reset .reset-still-grid figure:nth-child(1){grid-column:1/-1}
     #reset .reset-still-grid figure:nth-child(n+2){grid-column:span 1}
   }
   `;
   document.head.append(style);
   for(const link of page.querySelectorAll('.reset-detail-link')){
     link.addEventListener('click',e=>{e.preventDefault();openFullscreen(overlay,null,link.href);});
   }

 }
 document.addEventListener('visibilitychange',sync);window.addEventListener('lifeafterlogic:route-change',sync);
 link.href=source(seed,layout,false);sync();
})();