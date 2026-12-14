import { bindArtworkFullscreen } from './artwork-fullscreen.js?v=1';
import { manageFilmPlayback } from './film-playback.js?v=4';
(() => {
  const listing=document.getElementById("experiments"), project=document.getElementById("gaussian");
  const thumb=document.getElementById("gaussian-thumb"), cover=document.getElementById("gaussian-cover");
  const gallery=document.getElementById("gaussian-gallery"), hero=document.getElementById("gaussian-hero");
  const live=document.getElementById("gaussian-live"), film=document.getElementById("gaussian-film");
  const label=document.getElementById("gaussian-media-label");
  if(!listing&&!project&&!document.getElementById('neural'))return;
  const nextBase="/test/media/matter-of-perspective/";
    const style=document.createElement("style");
    style.textContent=`
      .study img[role="button"]{cursor:zoom-in}
      .study img[role="button"]:focus-visible{outline:2px solid currentColor;outline-offset:3px}
      html.image-view-open,html.image-view-open body{overflow:hidden}
      .image-view{position:fixed;inset:0;margin:0;border:0;padding:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;box-sizing:border-box;background:var(--page-bg);color:var(--page-fg);overscroll-behavior:contain}
      .image-view[open]{display:grid;place-items:center;cursor:zoom-out}
      .image-view img{display:block;width:auto;height:auto;max-width:100%;max-height:100%;min-width:0;min-height:0;object-fit:contain}
      .image-view button{position:absolute;top:max(8px,env(safe-area-inset-top));right:max(8px,env(safe-area-inset-right));width:44px;height:44px;padding:0;appearance:none;-webkit-appearance:none;border:0;border-radius:0;box-shadow:none;background:transparent;color:var(--page-fg);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
      .image-view button::before,.image-view button::after{content:"";position:absolute;top:50%;left:50%;width:18px;height:1.4px;background:currentColor;transform:translate(-50%,-50%) rotate(45deg)}
      .image-view button::after{transform:translate(-50%,-50%) rotate(-45deg)}
      .image-view button:focus:not(:focus-visible){outline:none}
      .image-view button:focus-visible{outline:1px solid currentColor;outline-offset:-6px}
      @media(hover:hover){.image-view button:hover{opacity:.65}}
      #gaussian .study-hero{aspect-ratio:16/9;background:#030303}
      #gaussian .study-gallery figure{grid-column:auto;aspect-ratio:auto;background:transparent;overflow:visible}
      #gaussian .study-gallery img{position:static;display:block;width:100%;height:auto;object-fit:contain;opacity:1}
      #gaussian .study-gallery figcaption{font-size:11px;opacity:.65;padding:10px 0}
      #gaussian .study-gallery{align-items:start}
      @media(max-width:600px){#gaussian .study-gallery{grid-template-columns:1fr}}
    `;
    document.head.append(style);
    const viewer=document.createElement("dialog");
    viewer.className="image-view";
    viewer.setAttribute("aria-label","Full-screen image");
    const enlarged=document.createElement("img");enlarged.alt="";
    const closeButton=document.createElement("button");
    closeButton.type="button";
    closeButton.setAttribute("aria-label","Close image");
    viewer.append(enlarged,closeButton);
    document.body.append(viewer);
    const fullscreen=bindArtworkFullscreen(viewer);
    let opener=null;
    function openImage(image){
      if(viewer.open)return;
      opener=image;
      enlarged.src=image.dataset.full||image.dataset.routeSrc||image.currentSrc||image.src;
      enlarged.alt=image.alt;
      fullscreen.open();
      document.documentElement.classList.add("image-view-open");
      closeButton.focus({preventScroll:true});
    }
    viewer.addEventListener("click",()=>viewer.close());
    viewer.addEventListener("close",()=>{
      document.documentElement.classList.remove("image-view-open");
      enlarged.removeAttribute("src");
      if(opener && !opener.closest("section")?.hidden)opener.focus({preventScroll:true});
      opener=null;
    });
    window.addEventListener("lifeafterlogic:route-change",()=>{if(viewer.open)viewer.close();});
    for(const image of document.querySelectorAll("#gaussian .film-collage img,#gaussian .study-gallery img,#neural .neural-stills img")){
      image.tabIndex=0;
      image.setAttribute("role","button");
      image.setAttribute("aria-label","Enlarge image: "+image.alt);
      image.setAttribute("aria-haspopup","dialog");
      image.addEventListener("click",()=>openImage(image));
      image.addEventListener("keydown",event=>{
        if(event.key==="Enter"||event.key===" "){event.preventDefault();openImage(image);}
      });
    }
    cover?.addEventListener("load",()=>cover.classList.add("loaded"));
    if(project&&film&&live){
    film.hidden = false;
    live.hidden = true;
    film.setAttribute("aria-label", "Matter of Perspective — 60-second 4D reconstruction film");
    film.loop = true;
    }
    function showArtwork() {
      if (listing&&!listing.hidden&&cover&&!cover.hasAttribute("src")) cover.src = nextBase + "tile.webp";

    }
    window.addEventListener("lifeafterlogic:route-change", showArtwork);
    showArtwork();
    if(project&&film)manageFilmPlayback(project, [film], film);
})();
