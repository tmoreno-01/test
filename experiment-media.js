(() => {
  const listing=document.getElementById("experiments"), project=document.getElementById("gaussian");
  const thumb=document.getElementById("gaussian-thumb"), cover=document.getElementById("gaussian-cover");
  const gallery=document.getElementById("gaussian-gallery"), hero=document.getElementById("gaussian-hero");
  const live=document.getElementById("gaussian-live"), film=document.getElementById("gaussian-film");
  const label=document.getElementById("gaussian-media-label");
  if(!listing||!project||!cover||!gallery)return;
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
    const enlarged=document.createElement("img");
    const closeButton=document.createElement("button");
    closeButton.type="button";
    closeButton.setAttribute("aria-label","Close image");
    viewer.append(enlarged,closeButton);
    document.body.append(viewer);
    let opener=null;
    function openImage(image){
      if(viewer.open)return;
      opener=image;
      enlarged.src=image.currentSrc||image.src;
      enlarged.alt=image.alt;
      viewer.showModal();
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
    cover.addEventListener("load",()=>cover.classList.add("loaded"));
    film.muted=true;film.defaultMuted=true;film.loop=true;film.playsInline=true;film.preload="metadata";
    film.hidden=false;live.hidden=true;film.setAttribute("aria-label","Matter of Perspective — 60-second 4D reconstruction film");
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    const source="https://lifeafterlogic.com/media/matter-of-perspective/matter-of-perspective-web.mp4";
    const small=matchMedia("(max-width:760px),(pointer:coarse)");
    const mobileBase="/test/media/mobile-v1/";
 const getMobileManifest=()=>window.__lalMobileManifest||(window.__lalMobileManifest=fetch(mobileBase+"manifest.json",{signal:typeof AbortSignal!=="undefined"&&AbortSignal.timeout?AbortSignal.timeout(1600):undefined}).then(r=>r.ok?r.json():{}).catch(()=>({})));
    let visible=false, ready=!small.matches, manifest={}, mobileFailed=false, full=false, releaseTimer=null, position=0;
    if(small.matches)getMobileManifest().then(m=>{manifest=m;ready=true;sync();});
    function cancelRelease(){if(releaseTimer!==null){clearTimeout(releaseTimer);releaseTimer=null;}}
    function inFullscreen(){return full||document.fullscreenElement===film||document.pictureInPictureElement===film;}
    function release(){cancelRelease();if(Number.isFinite(film.currentTime)&&film.currentTime>0)position=film.currentTime;film.pause();if(film.hasAttribute("src")){film.removeAttribute("src");film.load();}}
    film.addEventListener("loadedmetadata",()=>{if(position>0&&position<film.duration)try{film.currentTime=position}catch(_){}});
    film.addEventListener("webkitbeginfullscreen",()=>{full=true;cancelRelease();});
    film.addEventListener("webkitendfullscreen",()=>{full=false;sync();});
    film.addEventListener("enterpictureinpicture",()=>{full=true;cancelRelease();});
    film.addEventListener("leavepictureinpicture",()=>{full=false;sync();});
    document.addEventListener("fullscreenchange",sync);
    function sync(){
      if (!listing.hidden && !cover.hasAttribute("src")) cover.src=nextBase+"tile.webp";
      if (!project.hidden && !film.hasAttribute("poster")) film.poster=nextBase+"cover.webp";
      if(project.hidden){release();return;}
      if((document.hidden||!visible)&&!inFullscreen()){film.pause();if(film.hasAttribute("src")&&releaseTimer===null)releaseTimer=setTimeout(()=>{releaseTimer=null;if((document.hidden||!visible)&&!inFullscreen())release();},12000);return;}
      cancelRelease();if(!ready)return;
      if(!film.hasAttribute("src")){const file=manifest[source]?.file;film.src=small.matches&&!mobileFailed&&file?mobileBase+file:source;}
      if(!reduced.matches)film.play().catch(()=>{});
    }
    film.addEventListener("error",()=>{if(!film.hasAttribute("src"))return;if(film.src!==source&&!mobileFailed){mobileFailed=true;film.removeAttribute("src");sync();return;}film.hidden=true;hero.style.background='black url("'+film.poster+'") center / contain no-repeat';});
    if("IntersectionObserver" in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(hero);
    else visible=true;
    document.addEventListener("visibilitychange",sync);
    window.addEventListener("lifeafterlogic:route-change",sync);
    sync();
})();