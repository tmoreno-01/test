import { manageFilmPlayback } from './film-playback.js?v=5';
import { bindArtworkFullscreen } from './artwork-fullscreen.js?v=1';
const section=document.getElementById('neural');
if(section){
 manageFilmPlayback(section,[...section.querySelectorAll('video.neural-video')],document.getElementById('neural-hero-film'));
 const buttons=section.querySelectorAll('.mismemories-mixed button');
 if(buttons.length){
  const dialog=document.createElement('dialog');dialog.className='atnw-lightbox';dialog.setAttribute('aria-label','Motion study');
  const detail=document.createElement('video');detail.muted=detail.defaultMuted=detail.loop=detail.playsInline=true;detail.preload='none';
  const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Close motion study');
  dialog.append(detail,close);document.body.append(dialog);const viewer=bindArtworkFullscreen(dialog);let opener;
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog||e.target===viewer.surface)dialog.close()});
  dialog.addEventListener('close',()=>{detail.pause();detail.removeAttribute('src');detail.removeAttribute('poster');detail.load();opener?.focus({preventScroll:true});opener=null});
  window.addEventListener('lifeafterlogic:route-change',()=>{if(section.hidden&&dialog.open)dialog.close()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)detail.pause();else if(dialog.open&&!matchMedia('(prefers-reduced-motion:reduce)').matches)detail.play().catch(()=>{})});
  for(const button of buttons)button.addEventListener('click',()=>{if(dialog.open)return;const video=button.querySelector('video');opener=button;detail.src=video.currentSrc||video.dataset.source;if(video.poster)detail.poster=video.poster;viewer.open();if(!matchMedia('(prefers-reduced-motion:reduce)').matches)detail.play().catch(()=>{});close.focus({preventScroll:true})});
 }
}
