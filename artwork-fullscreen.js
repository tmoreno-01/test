// Native fullscreen uses a normal element inside the dialog, not the dialog itself.
export function nativeFullscreenElement(){return document.fullscreenElement||document.webkitFullscreenElement||null;}
export function requestNativeFullscreen(element){
 const request=element.requestFullscreen||element.webkitRequestFullscreen;
 if(!request)return Promise.resolve(false);
 try{return Promise.resolve(request.call(element)).then(()=>true,()=>false);}catch(_){return Promise.resolve(false);}
}
export function exitNativeFullscreen(){
 const exit=document.exitFullscreen||document.webkitExitFullscreen;
 if(!exit||!nativeFullscreenElement())return Promise.resolve();
 try{return Promise.resolve(exit.call(document)).catch(()=>{});}catch(_){return Promise.resolve();}
}
export function bindArtworkFullscreen(dialog){
 if(!document.getElementById('artwork-fullscreen-style')){
  const style=document.createElement('style');style.id='artwork-fullscreen-style';
  style.textContent=`
   .artwork-fullscreen-surface{position:relative;display:grid;grid-template: minmax(0,1fr) / minmax(0,1fr);place-items:center;width:100%;height:100%;min-width:0;min-height:0;box-sizing:border-box;overflow:hidden;background:#090909;color:#fff}
   .artwork-fullscreen-surface:fullscreen{width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;background:#090909}
   .artwork-fullscreen-surface:-webkit-full-screen{width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;background:#090909}
   .image-view .artwork-fullscreen-surface > img,.atnw-lightbox .artwork-fullscreen-surface > img,.atnw-lightbox .artwork-fullscreen-surface > video{display:block;width:100%;height:100%;max-width:100%;max-height:100%;min-width:0;min-height:0;object-fit:contain;object-position:center}
   .artwork-fullscreen-surface > [hidden]{display:none!important}
   .artwork-fullscreen-surface > button{position:absolute;z-index:10;color:#fff!important;background:transparent!important;box-shadow:none!important}
   html.artwork-fullscreen-open,html.artwork-fullscreen-open body{overflow:hidden}
  `;document.head.append(style);
 }
 const surface=document.createElement('div');surface.className='artwork-fullscreen-surface';surface.append(...dialog.childNodes);dialog.append(surface);
 let entered=false,generation=0;
 function changed(){if(nativeFullscreenElement()===surface){entered=true;return;}if(entered){entered=false;if(dialog.open)dialog.close();}}
 document.addEventListener('fullscreenchange',changed);document.addEventListener('webkitfullscreenchange',changed);
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(dialog.open)dialog.close();});
 dialog.addEventListener('close',()=>{generation++;entered=false;document.documentElement.classList.remove('artwork-fullscreen-open');if(nativeFullscreenElement()===surface)exitNativeFullscreen();});
 return {surface,open(){
  if(dialog.open)return;
  dialog.showModal();document.documentElement.classList.add('artwork-fullscreen-open');const token=++generation;
  requestNativeFullscreen(surface).then(()=>{if(token!==generation||!dialog.open){if(nativeFullscreenElement()===surface)exitNativeFullscreen();return;}if(nativeFullscreenElement()===surface)entered=true;});
 }};
}
