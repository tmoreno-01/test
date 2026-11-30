(() => {
 const page=document.getElementById('reset'),hero=document.getElementById('reset-stage');
 if(!page||!hero||page.dataset.finalMounted)return;page.dataset.finalMounted='1';
 const local='/test/media/reset/versions/v.03/final.html';
 const layouts=['columns','strata','territories','continuous','woven','archipelago','faultline','monolith','register','crossroads','constellation','interlace','cantilever','offset-register','nested-core','tributaries','asymmetric-loom','open-court','longitudinal','chambers','split-axis','keystone','orthogonal-delta','counterweight','stepped-court','broken-register','nested-bands','asymmetric-crossing','buttress','braided-spines','inset-chambers','offset-courtyard','staggered-terraces','split-cantilever','faulted-spines','offset-atria','unequal-register','interlocked-courts'];
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),fresh=()=>crypto.getRandomValues(new Uint32Array(1))[0],pick=()=>layouts[Math.floor(Math.random()*layouts.length)];
 const source=(seed,layout,preview=true)=>local+'#study=10&seed='+seed+'&layout='+encodeURIComponent(layout)+(preview?'&preview=1':'');
 const link=page.querySelector('#reset-full'),reseed=page.querySelector('#reset-reseed'),fullLabel=link.querySelector('.contact-label');
 const previews=[...page.querySelectorAll('.reset-preview')],ratios=new Map(previews.map(p=>[p,0]));
 let seed=fresh(),layout=pick(),frame=null,visible=false,full=false,active=null,variationFrame=null,stillFrame=null,cssFull=false,restoreStyle=null,oldOverflow='';
 const usedSeeds=new Set([seed]),usedLayouts=new Set([layout]);
 for(const p of previews){
   let s,l;do{s=fresh();}while(usedSeeds.has(s));usedSeeds.add(s);
   do{l=pick();}while(usedLayouts.has(l));usedLayouts.add(l);
   p.dataset.seed=String(s);p.dataset.layout=l;
 }
 const overlay=document.createElement('div');
 overlay.setAttribute('aria-label','Fullscreen RESET variation');overlay.hidden=true;
 overlay.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2147483646;background:#050505;cursor:zoom-out;overflow:hidden;';
 document.body.append(overlay);
 const exitSurface=document.createElement('button');
 exitSurface.type='button';exitSurface.setAttribute('aria-label','Exit fullscreen');
 exitSurface.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:10;background:transparent;border:0;cursor:zoom-out;touch-action:manipulation;';
 exitSurface.hidden=true;
 hero.append(exitSurface);
 function message(f,type,data){if(f?.contentWindow)f.contentWindow.postMessage({type,...data},location.origin);}
 function makeFrame(s,l,preview=true){const f=document.createElement('iframe');f.title='RESET — live evolutionary composition';f.allowFullscreen=true;f.src=source(s,l,preview);return f;}
 function heroOn(){return !page.hidden&&!document.hidden&&(visible||full)&&(!active||active===hero);}
 function mount(){if(frame)return;const f=makeFrame(seed,layout,false);frame=f;f.addEventListener('load',()=>{if(frame===f){const back=f.contentDocument?.getElementById('back');if(back)back.hidden=true;message(f,'study-visibility',{visible:heroOn()});message(f,'study-quality',{fullscreen:full,full});}});hero.append(f);}
 function previewOn(p){return !page.hidden&&!document.hidden&&!active&&(ratios.get(p)||0)>.08;}
 function sync(){
   if(page.hidden&&active){closeFullscreen();return;}
   const playing=heroOn();
   message(variationFrame,'study-visibility',{visible:!!active&&active===overlay&&!document.hidden&&!page.hidden});
   if(!page.hidden&&!document.hidden&&!active)mount();
   // Retain the actual ecosystem when off-screen; only a deliberate reseed destroys it.
   message(frame,'study-visibility',{visible:playing});
   // Every visible variation has its own live frame; do not compete for one slot.
   for(const p of previews){
     let f=p.querySelector('iframe');
     // Keep the actual simulation, its canvas and its history alive for this
     // page session. Intersection changes only pause/resume, never recreate it.
     if(f){message(f,'study-visibility',{visible:previewOn(p)});continue;}
     if(!previewOn(p))continue;
     f=makeFrame(Number(p.dataset.seed),p.dataset.layout);
     f.addEventListener('load',()=>{
       if(!f.isConnected)return;
       message(f,'study-visibility',{visible:previewOn(p)});
       if(f.contentDocument?.querySelector('canvas'))f.classList.add('is-ready');
     });
     p.append(f);
   }
 }
 function update(s,l){seed=s;layout=l;if(frame){frame.remove();frame=null;}link.href=source(seed,layout,false);sync();}
 function finishFullscreen(){
   if(!active)return;
   const target=active;active=null;full=false;cssFull=false;
   if(restoreStyle!==null){if(restoreStyle)target.setAttribute('style',restoreStyle);else target.removeAttribute('style');restoreStyle=null;}
   document.documentElement.style.overflow=oldOverflow;
   exitSurface.hidden=true;
   if(target===overlay){variationFrame?.remove();variationFrame=null;stillFrame?.remove();stillFrame=null;overlay.hidden=true;}
   message(frame,'study-quality',{fullscreen:false,full:false});
   fullLabel.textContent='Fullscreen';sync();
 }
 async function closeFullscreen(){
   if(!active)return;
   if(document.fullscreenElement===active&&document.exitFullscreen){try{await document.exitFullscreen();}catch(_){return;}}
   finishFullscreen();
 }
 async function openFullscreen(target,p,still){
   if(active){await closeFullscreen();return;}
   active=target;full=target===hero;
   oldOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
   if(full){mount();exitSurface.hidden=false;fullLabel.textContent='Exit fullscreen';}
   else{
     overlay.hidden=false;
     if(still){stillFrame=document.createElement('img');stillFrame.src=still;stillFrame.alt='RESET selected state';stillFrame.style.cssText='display:block;width:100%;height:100%;object-fit:contain;pointer-events:none;';overlay.append(stillFrame);}else{
     const f=makeFrame(Number(p.dataset.seed),p.dataset.layout,false);
     f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;';
     variationFrame=f;
     f.addEventListener('load',()=>{if(variationFrame!==f)return;const back=f.contentDocument?.getElementById('back');if(back)back.hidden=true;message(f,'study-quality',{fullscreen:true,full:true});message(f,'study-visibility',{visible:active===overlay&&!document.hidden&&!page.hidden});});
     overlay.append(f);
     }
   }
   sync();message(frame,'study-quality',{fullscreen:full,full});
   if(target.requestFullscreen){try{await target.requestFullscreen();return;}catch(_){}}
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
 exitSurface.addEventListener('click',e=>{e.stopPropagation();closeFullscreen();});
 overlay.addEventListener('click',closeFullscreen);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active&&cssFull)closeFullscreen();});
 document.addEventListener('fullscreenchange',()=>{if(active&&!document.fullscreenElement&&!cssFull)finishFullscreen();});
 if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.target===hero)visible=e.isIntersecting;else ratios.set(e.target,e.intersectionRatio);}sync();},{threshold:[0,.08,.18,.4,.7,1]});io.observe(hero);previews.forEach(p=>io.observe(p));}else{const measure=()=>{for(const p of [hero,...previews]){const r=p.getBoundingClientRect(),area=Math.max(0,Math.min(r.right,innerWidth)-Math.max(r.left,0))*Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(r.top,0)),ratio=r.width*r.height?area/(r.width*r.height):0;if(p===hero)visible=ratio>0;else ratios.set(p,ratio);}sync();};window.addEventListener('scroll',measure,{passive:true});window.addEventListener('resize',measure,{passive:true});measure();}
 // Selected states and genuine engine excerpts, separate from random live previews.
 const process=page.querySelector('.study-process');
 if(process){
   const style=document.createElement('style');
   style.textContent=`
   #reset .reset-selected{margin-top:clamp(42px,6vw,94px)}
   #reset .reset-selected h2,#reset .reset-code h2{font-weight:400;letter-spacing:-.045em;margin:0 0 18px}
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
   #reset .reset-code{margin:clamp(28px,4vw,62px) 0;border-top:1px solid color-mix(in srgb,currentColor 19%,transparent);padding-top:24px}
   #reset .reset-code-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--tile-gap,12px)}
   #reset .reset-code figure{margin:0;min-width:0;background:#080808;color:#e1e0d9;border:1px solid #252525}
   #reset .reset-code figcaption{display:flex;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:1px solid #252525;color:#b7b7b7;font:11px monospace}
   #reset .reset-code pre{margin:0;padding:20px 16px;overflow:auto;font:clamp(10px,1vw,14px)/1.65 monospace;tab-size:2;white-space:pre}
   #reset .reset-code .syntax{color:#df8fba}
   #reset .reset-code .number{color:#b4cd96}
   #reset .reset-code p{font-size:12px;line-height:1.5;margin:0;padding:0 16px 16px;color:#a9a9a9}
   @media(max-width:600px){#reset .reset-code-grid{grid-template-columns:1fr}#reset .reset-code figcaption{flex-wrap:wrap;gap:5px}#reset .reset-code pre{font-size:11px}}
   `;
   document.head.append(style);
   const selected=document.createElement('section');selected.className='reset-selected';
   selected.innerHTML='<h2>Selected states</h2><div class="reset-still-grid"></div>';
   process.before(selected);
   const grid=selected.querySelector('.reset-still-grid');
   // All five are local details. Crop the existing clean native images
   // immediately if the new ultra-resolution exports have not deployed yet.
   const states=[
     ['gallery-detail-01.webp','gallery-01.webp','Fine interlocking horizontal traces',.46,.51,.18,2.1],
     ['gallery-detail-02.webp','gallery-02.webp','Blue microstructure and pixel lattice',.68,.72,.14,1.08],
     ['gallery-detail-03.webp','gallery-03.webp','Red and white mutations at a structural boundary',.72,.68,.17,1.32],
     ['gallery-detail-04.webp','gallery-04.webp','Orange and cyan fragments and construction lines',.72,.57,.16,1.32],
     ['gallery-detail-05.webp','gallery-05.webp','Green and white dense vertical microstructure',.77,.76,.13,1.32]
   ];
   states.forEach(([file,fallback,description,cx,cy,fraction,aspect],index)=>{
     const figure=document.createElement('figure'),button=document.createElement('button'),img=document.createElement('img');
     const base='/test/media/reset/';let fallbackPending=false,usingFallback=false;
     button.type='button';button.setAttribute('aria-label','Enlarge RESET detail '+(index+1));img.alt='RESET — '+description;img.loading='lazy';img.decoding='async';
     img.addEventListener('error',()=>{if(!usingFallback){usingFallback=true;fallbackPending=true;img.src=base+fallback;}});
     img.addEventListener('load',()=>{
       if(!fallbackPending)return;fallbackPending=false;
       const w=img.naturalWidth,h=img.naturalHeight,cw=Math.min(Math.round(w*fraction),Math.floor(h*aspect)),ch=Math.round(cw/aspect);
       const x=Math.max(0,Math.min(w-cw,Math.round(w*cx-cw/2))),y=Math.max(0,Math.min(h-ch,Math.round(h*cy-ch/2)));
       const canvas=document.createElement('canvas');canvas.width=cw;canvas.height=ch;
       const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(img,x,y,cw,ch,0,0,cw,ch);
       img.src=canvas.toDataURL('image/png');
     });
     button.addEventListener('click',()=>openFullscreen(overlay,null,img.currentSrc||img.src));button.append(img);figure.append(button);grid.append(figure);img.src=base+file;
   });
   const code=document.createElement('section');code.className='reset-code';
   code.innerHTML='<h2>System excerpts</h2><div class="reset-code-grid"></div>';
   const excerpts=[
     ['01 / GENETIC INHERITANCE','ecology-final.js',`const g = parent
  ? parent.g.slice()
  : new Float32Array(56);

if (parent && partner) {
  for (let i = 0; i < g.length; i++)
    if (R() < .24) g[i] = partner.g[i];
  modules =
    (modules & Math.floor(R()*8)) |
    (partner.modules & Math.floor(R()*8));
  stats.hybridBirths++;
}`,'Genome recombination and inherited behavioural modules.'],
     ['02 / ENVIRONMENTAL FEEDBACK','ecology-final.js',`const supply =
  (.025 + .065*(conduct[k] || 0)
    + .028*(external ? external[r] || 0 : 0))
  * (.8 + .4*refuge[k]);

food[k] = clamp(food[k] + dt*4*(
  supply*climate[r]*(1-food[k])
  - (1-Math.min(1,climate[r]))*.12*food[k]
));
ghost[k] *= Math.exp(-dt*4/120);
signalNext[k] = clamp(s + dt*4*(
  .23*(total/Math.max(n,1)-s) - .14*s
));`,'Resource renewal, decay and diffusion through neighbouring cells.']
   ];
   for(const [title,file,sourceCode,description] of excerpts){
     const figure=document.createElement('figure'),cap=document.createElement('figcaption'),pre=document.createElement('pre'),desc=document.createElement('p');
     cap.innerHTML='<span>'+title+'</span><span>'+file+'</span>';
     // Token highlighting; text is never interpreted as HTML.
     const parts=sourceCode.split(/(\\b(?:const|new|if|for|let)\\b|\\b\\d+(?:\\.\\d+)?\\b|\\.\\d+)/g);
     for(const part of parts){const span=document.createElement('span');span.textContent=part;if(/^(const|new|if|for|let)$/.test(part))span.className='syntax';else if(/^\\d|^\\.\\d/.test(part))span.className='number';pre.append(span);}
     desc.textContent=description;figure.append(cap,pre,desc);code.querySelector('.reset-code-grid').append(figure);
   }
   process.after(code);
 }
 document.addEventListener('visibilitychange',sync);window.addEventListener('lifeafterlogic:route-change',sync);
 link.href=source(seed,layout,false);sync();
})();