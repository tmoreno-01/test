import { bindExactVideoPoster } from './video-posters.js?v=1';
import { bindArtworkFullscreen } from './artwork-fullscreen.js?v=1';
(()=>{
  const section=document.getElementById('atnw');
  if(!section)return;
  const base='/test/media/all-that-never-was/';
  const r2='https://lifeafterlogic.com/media/experiments/';
  const mobile=matchMedia('(max-width:700px), (pointer:coarse) and (max-height:540px)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const gallery=section.querySelector('.atnw-gallery');
  const dialog=document.createElement('dialog');dialog.className='atnw-lightbox';dialog.setAttribute('aria-label','Artwork detail');
  const large=document.createElement('img');large.alt='';
  const detailVideo=document.createElement('video');detailVideo.hidden=true;
  const close=document.createElement('button');close.type='button';close.setAttribute('aria-label','Close');
  function configure(clip){clip.controls=false;clip.removeAttribute('controls');clip.defaultMuted=clip.muted=true;clip.loop=true;clip.playsInline=true;clip.disablePictureInPicture=true;clip.disableRemotePlayback=true;clip.setAttribute('muted','');clip.setAttribute('playsinline','');clip.setAttribute('x-webkit-airplay','deny');}
  configure(detailVideo);
  dialog.append(large,detailVideo,close);document.body.append(dialog);
  const fullscreen=bindArtworkFullscreen(dialog);
  let opener=null;
  const players=[];
  const onScreen=new Set();
  const newDesktop=[r2+'desktop/an-unlikely-continuum-desktop.mp4',r2+'an-unlikely-continuum-desktop.mp4'];
  const newPhone=[r2+'phone/an-unlikely-continuum-iphone.mp4',r2+'an-unlikely-continuum-iphone.mp4'];
  const oldDesktop=[r2+'all-that-never-was-web.mp4',base+'all-that-never-was-web.mp4'];
  const oldPhone=[r2+'phone/all-that-never-was-mobile.mp4',base+'phone/all-that-never-was-mobile.mp4'];
  const unique=a=>[...new Set(a)];
  function active(p){return onScreen.has(p.clip)&&!section.hidden&&!document.hidden&&!dialog.open&&!reduced.matches;}
  function choose(p){return p.sources().find(src=>!p.failed.has(src));}
  function sync(p){
    const clip=p.clip;
    if(p.normal){
      const fullscreen=document.fullscreenElement===clip||clip.webkitDisplayingFullscreen===true;
      const visible=!section.hidden&&!dialog.open&&(fullscreen||(!document.hidden&&onScreen.has(clip)));
      if(!visible){if(!clip.paused){p.resume=true;clip.pause();}return;}
      if(!p.current){const src=choose(p);if(!src)return;p.current=src;p.resume=!reduced.matches;clip.preload='auto';clip.src=src;clip.load();}
      if(p.resume&&!reduced.matches){p.resume=false;clip.play().catch(()=>{});}
      return;
    }
    const previewVisible=onScreen.has(clip)&&!section.hidden&&!document.hidden&&!dialog.open;
    if(!previewVisible){clip.pause();return;}
    if(!p.current){const next=choose(p);if(!next)return;p.current=next;clip.preload='auto';clip.src=next;clip.load();}
    if(reduced.matches){clip.pause();return;}
    clip.play().catch(()=>{clip.classList.remove('is-playing');});
  }
  function syncAll(){for(const p of players)sync(p);}
  function register(clip,sources,responsive=false){
    if(!clip)return;
    if(responsive){clip.controls=true;clip.defaultMuted=clip.muted=true;clip.loop=true;clip.playsInline=true;}else configure(clip);
    const p={clip,sources,failed:new Set(),current:null,responsive,normal:responsive,resume:false};
    players.push(p);
    bindExactVideoPoster(clip,url=>{const button=clip.closest('button[data-loop]');if(button){button.dataset.full=url;const img=button.querySelector('img');if(img)img.src=url;}});
    clip.addEventListener('playing',()=>{if(p.normal||active(p))clip.classList.add('is-playing');else clip.pause();});
    clip.addEventListener('error',()=>{if(p.current)p.failed.add(p.current);p.current=null;clip.classList.remove('is-playing');sync(p);});
    return p;
  }
  register(document.getElementById('atnw-film'),()=>unique(mobile.matches?[...newPhone,...newDesktop]:[...newDesktop,...newPhone]),true);
  register(document.getElementById('atnw-companion-film'),()=>unique(mobile.matches?[...oldPhone,...oldDesktop]:[...oldDesktop,...oldPhone]),true);
  const extraDesktop=[r2+'an-unlikely-continuum-new-test-desktop.mp4',r2+'desktop/an-unlikely-continuum-new-test-desktop.mp4'];
  const extraPhone=[r2+'phone/an-unlikely-continuum-new-test-iphone.mp4',r2+'an-unlikely-continuum-new-test-iphone.mp4'];
  register(document.getElementById('atnw-new-test-film'),()=>unique(mobile.matches?[...extraPhone,...extraDesktop]:[...extraDesktop,...extraPhone]),true);
  for(const clip of gallery?.querySelectorAll('video.atnw-loop')||[])register(clip,()=>[clip.dataset.src]);
  let detailSources=[],detailIndex=0;
  function loadDetail(){
    if(reduced.matches||detailIndex>=detailSources.length){detailVideo.hidden=true;large.hidden=false;return;}
    detailVideo.src=detailSources[detailIndex++];detailVideo.hidden=false;large.hidden=true;detailVideo.play().catch(()=>{detailVideo.hidden=true;large.hidden=false;});
  }
  function openDetail(button,still,alt,sources){
    opener=button;if(still)large.src=still;else large.removeAttribute('src');large.alt=alt||'';large.hidden=false;detailVideo.hidden=true;detailSources=unique(sources.filter(Boolean));detailIndex=0;
    fullscreen.open();syncAll();if(detailSources.length&&!reduced.matches){if(still)detailVideo.poster=still;else detailVideo.removeAttribute('poster');loadDetail();}close.focus({preventScroll:true});
  }
  detailVideo.addEventListener('error',()=>{if(dialog.open)loadDetail();});
  gallery?.addEventListener('click',e=>{const b=e.target.closest('button[data-full]');if(b)openDetail(b,b.dataset.full,b.querySelector('img')?.alt,[b.dataset.loop]);});
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog||e.target===fullscreen.surface||e.target===large)dialog.close();});
  dialog.addEventListener('close',()=>{detailVideo.pause();detailVideo.removeAttribute('src');detailVideo.removeAttribute('poster');detailVideo.load();detailVideo.hidden=true;large.hidden=false;large.removeAttribute('src');detailSources=[];opener?.focus({preventScroll:true});opener=null;syncAll();});
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)onScreen.add(e.target);else onScreen.delete(e.target);}syncAll();},{threshold:0.05});
    for(const p of players)observer.observe(p.clip);
  }else{
    const check=()=>{for(const p of players){const r=p.clip.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&r.width>0)onScreen.add(p.clip);else onScreen.delete(p.clip);}syncAll();};
    window.addEventListener('scroll',check,{passive:true});window.addEventListener('resize',check);window.addEventListener('lifeafterlogic:route-change',check);check();
  }
  mobile.addEventListener?.('change',()=>{for(const p of players.filter(p=>p.responsive)){p.clip.pause();p.clip.classList.remove('is-playing');p.current=null;p.failed.clear();p.clip.removeAttribute('src');p.clip.load();}syncAll();});
  reduced.addEventListener?.('change',()=>{if(reduced.matches){detailVideo.pause();detailVideo.hidden=true;large.hidden=false;}syncAll();});
  document.addEventListener('fullscreenchange',syncAll);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)detailVideo.pause();else if(dialog.open&&!detailVideo.hidden&&!reduced.matches)detailVideo.play().catch(()=>{});syncAll();});
  window.addEventListener('lifeafterlogic:route-change',()=>{if(dialog.open)dialog.close();for(const p of players){if(!section.hidden&&!p.current)p.failed.clear();}syncAll();});
  syncAll();
})();
