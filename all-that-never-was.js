(()=> {
  const section=document.getElementById('atnw'), video=document.getElementById('atnw-film'), poster=document.getElementById('atnw-poster'), picker=document.getElementById('atnw-file'), preview=document.getElementById('atnw-preview'), message=document.getElementById('atnw-message');
  if(!section||!video||!picker)return;
  let checked=false, localUrl=null, coverChecked=false;
  const base='/test/media/all-that-never-was/';
  async function exists(url,type){try{const r=await fetch(url,{method:'HEAD',cache:'no-cache'});return r.ok&&(r.headers.get('content-type')||'').toLowerCase().includes(type);}catch{return false;}}
  function show(src){video.src=src;video.hidden=false;video.style.display='block';poster.hidden=true;poster.style.display='none';video.load();}
  async function sync(){
    const listing=document.getElementById('experiments');
    if(!coverChecked&&(!section.hidden||!listing.hidden)){coverChecked=true;if(await exists(base+'cover.webp','image/')){document.querySelectorAll('.atnw-cover').forEach(i=>{i.src=base+'cover.webp';i.width=1280;i.height=720;});video.poster=base+'cover.webp';}}
    if(section.hidden){video.pause();return;}
    if(!checked){checked=true;if(await exists(base+'v21.mp4','video/')){if(!localUrl){show(base+'v21.mp4');preview.hidden=true;}}}
  }
  picker.addEventListener('change',()=>{const file=picker.files?.[0];if(!file)return;video.pause();if(localUrl)URL.revokeObjectURL(localUrl);localUrl=URL.createObjectURL(file);show(localUrl);message.textContent='Local preview — this file stays on your device.';});
  video.addEventListener('error',()=>{video.hidden=true;video.style.display='none';poster.hidden=false;poster.style.display='block';preview.hidden=false;message.textContent='Film could not be played. Choose another local MP4.';});
  window.addEventListener('lifeafterlogic:route-change',sync);
  window.addEventListener('pagehide',e=>{if(!e.persisted&&localUrl)URL.revokeObjectURL(localUrl);});
  sync();
})();