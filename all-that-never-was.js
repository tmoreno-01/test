(()=> {
  const section=document.getElementById('atnw'), video=document.getElementById('atnw-film'), poster=document.getElementById('atnw-poster'), picker=document.getElementById('atnw-file'), preview=document.getElementById('atnw-preview'), message=document.getElementById('atnw-message');
  if(!section||!video||!picker)return;
  const base='/test/media/all-that-never-was/';
  const mobile=matchMedia('(max-width:700px), (pointer:coarse) and (max-height:540px)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const r2='https://lifeafterlogic.com/media/experiments/';
  const desktop=r2+'all-that-never-was-web.mp4', phone=r2+'phone/all-that-never-was-mobile.mp4';
  let localUrl=null, coverChecked=false, loading=false, source=null;
  const failed=new Set();
  const gallery=section.querySelector('.atnw-gallery'), stills=section.querySelector('.atnw-stills');
  let galleryLoaded=false;
  const dialog=document.createElement('dialog');dialog.className='atnw-lightbox';dialog.setAttribute('aria-label','Artwork still');
  const large=document.createElement('img');large.alt='';
  const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Close');
  dialog.append(large,close);document.body.append(dialog);
  let opener=null;
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog||e.target===large)dialog.close();});
  dialog.addEventListener('close',()=>{large.removeAttribute('src');opener?.focus({preventScroll:true});opener=null;});
  async function loadGallery(){
    if(section.hidden||galleryLoaded||!gallery)return;
    galleryLoaded=true;
    try{
      const response=await fetch(base+'stills/manifest.json',{cache:'no-cache'});
      if(!response.ok)throw Error('No stills yet');
      const names=await response.json();if(!Array.isArray(names))throw Error('Invalid manifest');
      for(const name of names){
        if(!/^[a-z0-9-]+\.webp$/i.test(name)||gallery.querySelector(`[data-still="${base}stills/${name}"]`))continue;
        const figure=document.createElement('figure'),button=document.createElement('button'),img=document.createElement('img');
        figure.hidden=true;button.type='button';button.setAttribute('aria-label','Enlarge artwork still');img.dataset.still=base+'stills/'+name;img.alt='Selected image from All That Never Was';img.loading='lazy';img.decoding='async';button.append(img);figure.append(button);gallery.append(figure);
      }
      for(const img of gallery.querySelectorAll('[data-still]')){
        const url=img.dataset.still, name=url.split('/').pop();
        if(!names.includes(name))continue;
        const figure=img.closest('figure'), button=img.closest('button');
        img.src=url;figure.hidden=false;
        img.addEventListener('error',()=>{figure.hidden=true;stills.hidden=!gallery.querySelector('figure:not([hidden])');},{once:true});
        button.addEventListener('click',()=>{opener=button;large.src=img.currentSrc||img.src;large.alt=img.alt;dialog.showModal();close.focus();});
      }
      stills.hidden=!gallery.querySelector('figure:not([hidden])');
    }catch{galleryLoaded=false;}
  }
  window.addEventListener('lifeafterlogic:route-change',()=>{if(dialog.open)dialog.close();loadGallery();});
  loadGallery();

  async function exists(url,type){try{const r=await fetch(url,{method:'HEAD',cache:'no-cache'});return r.ok&&(r.headers.get('content-type')||'').toLowerCase().includes(type);}catch{return false;}}
  function show(src){source=src;video.src=src;video.hidden=false;video.style.display='block';poster.hidden=true;poster.style.display='none';video.load();if(!section.hidden&&!reduced.matches)video.play().catch(()=>{});}
  function unavailable(){video.hidden=true;video.style.display='none';poster.hidden=false;poster.style.display='block';preview.hidden=false;}
  async function sync(){
    const listing=document.getElementById('experiments');
    if(!coverChecked&&(!section.hidden||!listing.hidden)){
      coverChecked=true;if(await exists(base+'cover.webp','image/')){document.querySelectorAll('.atnw-cover').forEach(i=>{i.src=base+'cover.webp';i.width=1920;i.height=1080;});video.poster=base+'cover.webp';}
    }
    if(section.hidden){video.pause();return;}
    if(localUrl){if(source!==localUrl)show(localUrl);return;}
    if(loading||source&&!failed.has(source))return;
    loading=true;
    try {
      for(const url of (mobile.matches?[phone,desktop]:[desktop,phone])){
        if(failed.has(url))continue;
        if(await exists(url,'video/')){if(!localUrl&&!section.hidden){preview.hidden=true;show(url);}return;}
        failed.add(url);
      }
      unavailable();
    } finally {loading=false;}
  }
  picker.addEventListener('change',()=>{const file=picker.files?.[0];if(!file)return;video.pause();if(localUrl)URL.revokeObjectURL(localUrl);localUrl=URL.createObjectURL(file);show(localUrl);message.textContent='';});
  video.addEventListener('error',()=>{if(source)failed.add(source);if(localUrl){URL.revokeObjectURL(localUrl);localUrl=null;}source=null;unavailable();sync();});
  mobile.addEventListener?.('change',()=>{if(!localUrl&&!section.hidden){const current=video.currentTime||0;video.pause();source=null;failed.clear();video.addEventListener('loadedmetadata',()=>{if(current<video.duration)video.currentTime=current;},{once:true});sync();}});
  window.addEventListener('lifeafterlogic:route-change',()=>{if(!section.hidden){if(!source)failed.clear();else if(!reduced.matches)video.play().catch(()=>{});}sync();});
  window.addEventListener('pagehide',e=>{if(!e.persisted&&localUrl)URL.revokeObjectURL(localUrl);});
  video.defaultMuted=video.muted=true;video.loop=true;
  sync();
})();