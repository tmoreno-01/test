(()=>{
  const section=document.getElementById('atnw'),video=document.getElementById('atnw-film'),poster=document.getElementById('atnw-poster');
  if(!section||!video||!poster)return;
  const base='/test/media/all-that-never-was/';
  const r2='https://lifeafterlogic.com/media/experiments/';
  const desktop=r2+'all-that-never-was-web.mp4',phone=r2+'phone/all-that-never-was-mobile.mp4';
  const mobile=matchMedia('(max-width:700px), (pointer:coarse) and (max-height:540px)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const failed=new Set();let source=null,restoreTime=0;
  video.poster=base+'cover.webp?v=2';video.defaultMuted=video.muted=true;video.loop=true;
  video.setAttribute('muted','');video.setAttribute('playsinline','');
  const gallery=section.querySelector('.atnw-gallery');
  const dialog=document.createElement('dialog');dialog.className='atnw-lightbox';dialog.setAttribute('aria-label','Artwork detail');
  const large=document.createElement('img');large.alt='';
  const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Close');
  const detailVideo=document.createElement('video');detailVideo.controls=true;detailVideo.loop=true;detailVideo.playsInline=true;detailVideo.muted=true;detailVideo.hidden=true;dialog.append(large,detailVideo,close);document.body.append(dialog);
  let opener=null;
  gallery?.addEventListener('click',e=>{const button=e.target.closest('button[data-full]');if(!button)return;opener=button;large.src=button.dataset.full;large.alt=button.querySelector('img')?.alt||'';large.hidden=false;detailVideo.hidden=true;dialog.showModal();if(button.dataset.loop&&!reduced.matches){detailVideo.src=button.dataset.loop;detailVideo.poster=button.dataset.full;detailVideo.hidden=false;large.hidden=true;detailVideo.play().catch(()=>{});}syncLoops();close.focus();});
  detailVideo.addEventListener('error',()=>{detailVideo.hidden=true;large.hidden=false;});
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog||e.target===large)dialog.close();});
  dialog.addEventListener('close',()=>{detailVideo.pause();detailVideo.removeAttribute('src');detailVideo.removeAttribute('poster');detailVideo.load();detailVideo.hidden=true;large.hidden=false;large.removeAttribute('src');opener?.focus({preventScroll:true});opener=null;syncLoops();});
  const loops=Array.from(gallery?.querySelectorAll('video.atnw-loop')||[]);
  const onScreen=new Set(),loopFailed=new WeakSet();
  function syncLoops(){
    for(const clip of loops){
      const active=onScreen.has(clip)&&!section.hidden&&!document.hidden&&!dialog.open&&!reduced.matches&&!loopFailed.has(clip);
      if(active){
        if(!clip.getAttribute('src')){clip.src=clip.dataset.src;clip.preload='auto';}
        clip.play().catch(()=>{clip.classList.remove('is-playing');});
      }else{clip.pause();if(reduced.matches)clip.classList.remove('is-playing');}
    }
  }
  for(const clip of loops){
    clip.defaultMuted=clip.muted=true;clip.loop=true;clip.playsInline=true;
    clip.addEventListener('playing',()=>{if(!reduced.matches)clip.classList.add('is-playing');});
    clip.addEventListener('error',()=>{loopFailed.add(clip);clip.classList.remove('is-playing');});
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)onScreen.add(entry.target);else onScreen.delete(entry.target);}syncLoops();},{threshold:0.05});
    for(const clip of loops)observer.observe(clip);
  }else{
    const check=()=>{for(const clip of loops){const r=clip.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&r.width>0)onScreen.add(clip);else onScreen.delete(clip);}syncLoops();};
    window.addEventListener('scroll',check,{passive:true});window.addEventListener('resize',check);window.addEventListener('lifeafterlogic:route-change',check);check();
  }
  reduced.addEventListener?.('change',syncLoops);
  document.addEventListener('visibilitychange',syncLoops);
  window.addEventListener('lifeafterlogic:route-change',syncLoops);
  function showPoster(){poster.hidden=false;poster.style.display='block';}
  function hidePoster(){poster.hidden=true;poster.style.display='none';}
  function unavailable(){video.pause();video.hidden=true;video.style.display='none';showPoster();}
  function show(src){source=src;showPoster();video.hidden=false;video.style.display='block';video.preload='auto';video.src=src;video.load();if(!section.hidden&&!reduced.matches)video.play().catch(()=>{});}
  function sync(){if(section.hidden){video.pause();return;}if(source&&!failed.has(source)){if(!reduced.matches)video.play().catch(()=>{});return;}const preferred=mobile.matches?[phone,desktop]:[desktop,phone];const local=mobile.matches?[base+'phone/all-that-never-was-mobile.mp4',base+'all-that-never-was-web.mp4']:[base+'all-that-never-was-web.mp4',base+'phone/all-that-never-was-mobile.mp4'];const next=[...preferred,...local].find(s=>!failed.has(s));if(next)show(next);else unavailable();}
  video.addEventListener('loadeddata',()=>{if(source){hidePoster();if(restoreTime>0&&Number.isFinite(video.duration)){video.currentTime=Math.min(restoreTime,Math.max(0,video.duration-.1));restoreTime=0;}}});
  video.addEventListener('playing',hidePoster);
  video.addEventListener('error',()=>{if(source)failed.add(source);source=null;showPoster();sync();});
  mobile.addEventListener?.('change',()=>{if(!section.hidden){restoreTime=video.currentTime||0;video.pause();source=null;failed.clear();sync();}});
  window.addEventListener('lifeafterlogic:route-change',()=>{if(dialog.open)dialog.close();if(!section.hidden&&!source)failed.clear();sync();});
  sync();
})();