(() => {
  const section = document.getElementById("neural");
  if (!section) return;
  const videos = Array.from(section.querySelectorAll("video.neural-video"));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia("(max-width: 760px), (pointer: coarse)");
  const ratios = new Map(videos.map(video => [video, 0]));
  const active = new Set();
  let preferred = null;
  function showPoster(video) {
    if (video.dataset.poster && !video.hasAttribute("poster")) video.poster = video.dataset.poster;
  }
  function release(video) {
    if (!video.hasAttribute("src")) return;
    video.pause();
    video.removeAttribute("src");
    video.dataset.usingMobile = "no";
    video.load();
  }
  function hydrate(video) {
    showPoster(video);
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
    if (!section.hidden && !document.hidden) {
      for (const video of videos) if ((ratios.get(video) || 0) > 0 || video === document.getElementById("neural-hero-film")) showPoster(video);
    }
    for (const video of videos) {
      if (!next.has(video)) {
        if (!video.paused) video.pause();
        active.delete(video);
        if (section.hidden || document.hidden || (ratios.get(video) || 0) < .05) release(video);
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
    const measure = () => {
      for (const video of videos) {
        const r = video.getBoundingClientRect();
        const height = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
        ratios.set(video, r.height ? height / r.height : 0);
      }
      sync();
    };
    window.addEventListener("scroll", measure, {passive:true});
    window.addEventListener("resize", measure);
    window.addEventListener("lifeafterlogic:route-change", measure);
    measure();
  }
  function onRoute() { if(section.hidden) preferred=null; sync(); }
  document.addEventListener("visibilitychange", () => sync());
  window.addEventListener("lifeafterlogic:route-change", onRoute);
  small.addEventListener?.("change", () => sync());
  motion.addEventListener?.("change", () => {
    if (motion.matches) videos.forEach(video => video.pause());
    else { active.clear(); sync(); }
  });
  sync();
})();