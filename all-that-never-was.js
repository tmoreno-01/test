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
  const dialog=document.createElement('dialog');dialog.className='atnw-lightbox';dialog.setAttribute('aria-label','Artwork still');
  const large=document.createElement('img');large.alt='';
  const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Close');
  dialog.append(large,close);document.body.append(dialog);
  let opener=null;
  gallery?.addEventListener('click',e=>{const button=e.target.closest('button[data-full]');if(!button)return;opener=button;large.src=button.dataset.full;large.alt=button.querySelector('img')?.alt||'';dialog.showModal();close.focus();});
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog||e.target===large)dialog.close();});
  dialog.addEventListener('close',()=>{large.removeAttribute('src');opener?.focus({preventScroll:true});opener=null;});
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