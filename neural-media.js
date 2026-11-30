(() => {
  const section = document.getElementById("neural");
  if (!section) return;
  const videos = Array.from(section.querySelectorAll("video.neural-video"));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia("(max-width: 760px), (pointer: coarse)");
  const ratios = new Map(videos.map(video => [video, 0]));
  const active = new Set();
  let preferred = null;
  function hydrate(video) {
    if (video.getAttribute("src")) return;
    const useMobile = small.matches && video.dataset.mobile;
    video.dataset.usingMobile = useMobile ? "yes" : "no";
    video.src = useMobile ? video.dataset.mobile : video.dataset.source;
    video.load();
  }
  for (const video of videos) {
    video.defaultMuted = video.muted = true;
    video.playsInline = true;
    video.addEventListener("error", () => {
      if (video.dataset.usingMobile === "yes") {
        video.dataset.usingMobile = "no";
        video.src = video.dataset.source;
        video.load();
        if (active.has(video) && !motion.matches && !section.hidden && !document.hidden) video.play().catch(() => {});
      }
    });
    video.addEventListener("pointerdown", () => {
      if (section.hidden) return;
      preferred = video;
      hydrate(video);
      sync(false);
    });
    video.addEventListener("play", () => {
      if (section.hidden || document.hidden) { video.pause(); return; }
      if (!active.has(video)) {
        preferred = video;
        sync(false);
      }
    });
  }
  function sync(autoplay = true) {
    if (preferred && (ratios.get(preferred) || 0) < .05) preferred = null;
    const visible = !section.hidden && !document.hidden
      ? videos.filter(video => (ratios.get(video) || 0) >= .12)
      : [];
    visible.sort((a,b) => (a === preferred ? -1 : b === preferred ? 1 : (ratios.get(b) || 0) - (ratios.get(a) || 0)));
    const next = new Set(visible.slice(0, small.matches ? 1 : 2));
    for (const video of videos) {
      if (!next.has(video)) {
        if (!video.paused) video.pause();
        active.delete(video);
        continue;
      }
      hydrate(video);
      if (!active.has(video)) {
        active.add(video);
        if (autoplay && !motion.matches) video.play().catch(() => {});
      }
    }
  }
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) ratios.set(entry.target, entry.intersectionRatio);
      sync();
    }, {threshold:[0,.05,.12,.25,.5,.75,1]});
    videos.forEach(video => observer.observe(video));
  } else {
    // Browsers without IntersectionObserver still offer click-to-play.
    videos.forEach(video => { ratios.set(video,1); hydrate(video); });
  }
  function onRoute() { if(section.hidden) preferred=null; sync(); }
  document.addEventListener("visibilitychange", () => sync());
  window.addEventListener("lifeafterlogic:route-change", onRoute);
  small.addEventListener?.("change", () => sync());
  motion.addEventListener?.("change", () => {
    if (motion.matches) videos.forEach(video => video.pause());
    else { active.clear(); sync(); }
  });
  // Upgrade the local preview to a full-resolution frame, selected from the source film.
  const regionalStill=section.querySelector("#regional-still");
  const regionalFilm=section.querySelector(".regional-film video");
  let regionalReady=false;
  let regionalPending=false;
  async function loadRegionalStill(){
    if(!regionalStill||!regionalFilm||regionalReady||regionalPending||section.hidden||document.hidden)return;
    regionalPending=true;
    const v=document.createElement("video");
    v.crossOrigin="anonymous";v.muted=true;v.playsInline=true;v.preload="auto";
    const wait=(name,act)=>new Promise((resolve,reject)=>{
      const done=()=>{clearTimeout(timer);v.removeEventListener(name,ok);v.removeEventListener("error",bad);};
      const ok=()=>{done();resolve();};const bad=()=>{done();reject(Error(name));};
      const timer=setTimeout(bad,10000);v.addEventListener(name,ok,{once:true});v.addEventListener("error",bad,{once:true});act();
    });
    try{
      await wait("loadeddata",()=>{v.src=regionalFilm.dataset.source;v.load();});
      await wait("seeked",()=>{v.currentTime=Math.min(3.5,Math.max(0,v.duration-.1));});
      const c=document.createElement("canvas");c.width=v.videoWidth;c.height=v.videoHeight;c.getContext("2d").drawImage(v,0,0);
      const blob=await new Promise(resolve=>c.toBlob(resolve,"image/webp",.94));
      if(blob){
        const frameURL=URL.createObjectURL(blob);
        regionalStill.src=frameURL;
        regionalFilm.poster=frameURL;
        regionalReady=true;
      }
    }catch(_){/* Keep the genuine locally extracted preview on failure. */}
    finally{regionalPending=false;v.pause();v.removeAttribute("src");v.load();}
  }
  if(regionalStill&&"IntersectionObserver" in window){
    const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&!section.hidden&&!document.hidden){loadRegionalStill().then(()=>{if(regionalReady)io.disconnect();});}},{rootMargin:"80px"});io.observe(regionalStill);
  }else if(regionalStill)loadRegionalStill();
  sync();
})();