(() => {
 const page=document.getElementById('reset'),hero=document.getElementById('reset-stage');
 if(!page||!hero||page.dataset.finalMounted)return;page.dataset.finalMounted='1';
 const local='/test/media/reset/versions/v.03/final.html';
 const layouts=['columns','strata','territories','continuous','woven','archipelago','faultline','monolith','register','crossroads','constellation','interlace','cantilever','offset-register','nested-core','tributaries','asymmetric-loom','open-court','longitudinal','chambers','split-axis','keystone','orthogonal-delta','counterweight','stepped-court','broken-register','nested-bands','asymmetric-crossing','buttress','braided-spines','inset-chambers','offset-courtyard','staggered-terraces','split-cantilever','faulted-spines','offset-atria','unequal-register','interlocked-courts'];
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),fresh=()=>crypto.getRandomValues(new Uint32Array(1))[0],pick=()=>layouts[Math.floor(Math.random()*layouts.length)];
 const source=(seed,layout,preview=true)=>local+'#study=10&seed='+seed+'&layout='+encodeURIComponent(layout)+(preview?'&preview=1':'');
 const play=page.querySelector('#reset-play'),link=page.querySelector('#reset-full'),reseed=page.querySelector('#reset-reseed'),pause=page.querySelector('#reset-pause'),caption=page.querySelector('#reset-current');
 const previews=[...page.querySelectorAll('.reset-preview')],ratios=new Map(previews.map(p=>[p,0]));
 let seed=fresh(),layout=pick(),frame=null,visible=false,manual=false,paused=false,full=false,activePreview=null;
 function message(f,type,data){if(f?.contentWindow)f.contentWindow.postMessage({type,...data},location.origin);}
 function makeFrame(s,l,preview=true){const f=document.createElement('iframe');f.title='RESET — live evolutionary composition';f.allowFullscreen=true;f.src=source(s,l,preview);return f;}
 function heroOn(){return !page.hidden&&!document.hidden&&!paused&&(manual||!motion.matches)&&(visible||full);}
 function mount(){if(frame)return;const f=makeFrame(seed,layout,false);frame=f;hero.append(f);f.addEventListener('load',()=>{if(frame===f){const back=f.contentDocument?.getElementById('back');if(back)back.hidden=true;message(f,'study-visibility',{visible:heroOn()});message(f,'study-quality',{fullscreen:full,full});}});}
 function sync(){
   const on=!page.hidden&&!document.hidden,playing=heroOn();
   if(playing)mount();
   // Retain the actual ecosystem when off-screen; only a deliberate reseed destroys it.
   message(frame,'study-visibility',{visible:playing});
   if(pause){pause.textContent=paused?'Resume':'Pause';pause.setAttribute('aria-pressed',String(paused));}
   caption.textContent=paused?'Paused · current state retained':'Live system';
   const candidate=on&&!playing&&!motion.matches&&!full?previews.filter(p=>(ratios.get(p)||0)>.18).sort((a,b)=>ratios.get(b)-ratios.get(a))[0]:null;
   if(activePreview!==candidate){if(activePreview){const old=activePreview.querySelector('iframe');message(old,'study-visibility',{visible:false});old?.remove();}activePreview=candidate||null;}
   if(activePreview&&!activePreview.querySelector('iframe')){const p=activePreview,f=makeFrame(Number(p.dataset.seed),p.dataset.layout);p.append(f);f.addEventListener('load',()=>{
       const on=activePreview===p&&!document.hidden&&!page.hidden;
       message(f,'study-visibility',{visible:on});
       // Preserve the seed still underneath until the simulation has painted.
       if(on&&f.contentDocument?.querySelector('canvas'))setTimeout(()=>{if(activePreview===p&&f.isConnected&&!document.hidden&&!page.hidden)f.classList.add('is-ready');},220);
     });}
 }
 function update(s,l,scroll=false){seed=s;layout=l;manual=true;paused=false;if(frame){frame.remove();frame=null;}link.href=source(seed,layout,false);if(scroll)hero.scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'start'});sync();}
 for(const p of previews){const card=p.closest('figure'),open=()=>update(Number(p.dataset.seed),p.dataset.layout,true);card.querySelector('button').addEventListener('click',open);p.addEventListener('click',open);}
 reseed.addEventListener('click',()=>update(fresh(),pick()));
 play.addEventListener('click',()=>{manual=true;paused=false;sync();});
 pause?.addEventListener('click',()=>{manual=true;paused=!paused;sync();});
 link.addEventListener('click',async e=>{if(!hero.requestFullscreen)return;e.preventDefault();manual=true;paused=false;mount();try{await hero.requestFullscreen();}catch(_){window.open(link.href,'_blank','noopener');}});
 document.addEventListener('fullscreenchange',()=>{full=document.fullscreenElement===hero;message(frame,'study-quality',{fullscreen:full,full});sync();});
 if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.target===hero)visible=e.isIntersecting;else ratios.set(e.target,e.intersectionRatio);}sync();},{threshold:[0,.18,.4,.7,1]});io.observe(hero);previews.forEach(p=>io.observe(p));}else{visible=true;sync();}
 document.addEventListener('visibilitychange',sync);window.addEventListener('lifeafterlogic:route-change',sync);motion.addEventListener?.('change',sync);
 link.href=source(seed,layout,false);sync();
})();