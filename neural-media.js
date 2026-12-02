(() => {
  const section = document.getElementById("neural");
  if (!section) return;
  const videos = Array.from(section.querySelectorAll("video.neural-video"));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia("(max-width: 760px), (pointer: coarse)");
  const ratios = new Map(videos.map(video => [video, 0]));
  const active = new Set();
  const failed = new WeakSet();
  const retries = new WeakMap();
  const positions = new WeakMap();
  const hero = document.getElementById("neural-hero-film");
  // Set to the existing public R2/custom-domain origin when supplied, or use the allowlisted Worker routes.
  const R2_MEDIA_BASE = "";
  function desktopSource(video) {
    if (R2_MEDIA_BASE && video.dataset.r2Key) return new URL(video.dataset.r2Key, R2_MEDIA_BASE.replace(/\/$/,"")+"/").href;
    return video.dataset.source;
  }
  let preferred = null;
  function showPoster(video) {
    if (video.dataset.poster && !video.hasAttribute("poster")) video.poster = video.dataset.poster;
  }
  function release(video) {
    if (!video.hasAttribute("src")) return;
    if (Number.isFinite(video.currentTime) && video.currentTime > 0) positions.set(video, video.currentTime);
    video.pause();
    video.removeAttribute("src");
    video.dataset.usingMobile = "no";
    video.load();
  }
  function hydrate(video) {
    showPoster(video);
    if (failed.has(video) || video.getAttribute("src")) return;
    video.preload = "metadata";
    const useMobile = small.matches && video.dataset.mobile;
    video.dataset.usingMobile = useMobile ? "yes" : "no";
    video.src = useMobile ? video.dataset.mobile : desktopSource(video);
    video.load();
  }
  for (const video of videos) {
    video.defaultMuted = video.muted = true;
    video.playsInline = true;
    const retry = document.createElement("button");
    retry.type = "button"; retry.className = "neural-video-retry"; retry.textContent = "Play film"; retry.hidden = false;
    retry.setAttribute("aria-label", "Retry " + (video.getAttribute("aria-label") || "film"));
    video.parentElement.append(retry); retries.set(video,retry);
    retry.addEventListener("click", () => {
      if (section.hidden) return;
      failed.delete(video); retry.hidden = true; release(video); preferred = video; active.delete(video);
      hydrate(video); sync(false); active.add(video); video.play().catch(() => { retry.hidden = false; });
    });
    video.addEventListener("loadedmetadata", () => {
      const t = positions.get(video);
      if (Number.isFinite(t) && t > 0 && t < video.duration) { try { video.currentTime = t; } catch (_) {} }
    });
    video.addEventListener("playing", () => { retry.hidden = true; retry.textContent = "Play film"; });
    video.addEventListener("error", () => {
      if (!video.hasAttribute("src")) return;
      if (video.dataset.usingMobile === "yes") {
        video.dataset.usingMobile = "no";
        video.src = desktopSource(video);
        video.load();
        if (active.has(video) && !motion.matches && !section.hidden && !document.hidden) video.play().catch(() => {});
        return;
      }
      failed.add(video); active.delete(video); retry.textContent = "Film unavailable · retry"; retry.hidden = false;
    });
    video.addEventListener("pointerdown", () => {
      if (section.hidden) return;
      if (failed.has(video)) return;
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
      ? videos.filter(video => !failed.has(video) && (ratios.get(video) || 0) >= .12)
      : [];
    visible.sort((a,b) => (a === preferred ? -1 : b === preferred ? 1 : a === hero && (ratios.get(a)||0) >= .25 ? -1 : b === hero && (ratios.get(b)||0) >= .25 ? 1 : (ratios.get(b) || 0) - (ratios.get(a) || 0)));
    const next = new Set(visible.slice(0, small.matches ? 1 : 2));
    if (!section.hidden && !document.hidden) {
      for (const video of videos) if ((ratios.get(video) || 0) > 0 || video === document.getElementById("neural-hero-film")) showPoster(video);
    }
    for (const video of videos) {
      if (!next.has(video)) {
        if (!video.paused) video.pause();
        active.delete(video);
        if (!section.hidden && !failed.has(video)) { const button = retries.get(video); button.textContent = "Play film"; button.hidden = video.hasAttribute("src"); }
        // Do not tear down the buffer during scrolling. Release only on route exit.
        if (section.hidden) { release(video); failed.delete(video); retries.get(video).hidden=true; }
        continue;
      }
      hydrate(video);
      if (!active.has(video)) {
        active.add(video);
        retries.get(video).hidden = autoplay && !motion.matches;
        if (autoplay && !motion.matches) video.play().catch(error => {
          if (error.name !== "AbortError" && active.has(video)) { const button=retries.get(video); button.textContent="Play film"; button.hidden=false; }
        });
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
  function onRoute() {
    if (section.hidden) { preferred=null; sync(); return; }
    requestAnimationFrame(() => {
      for(const video of videos){const r=video.getBoundingClientRect();const h=Math.max(0,Math.min(r.bottom,innerHeight)-Math.max(0,r.top));ratios.set(video,r.height?h/r.height:0);}
      active.clear(); sync();
    });
  }
  document.addEventListener("visibilitychange", () => sync());
  window.addEventListener("lifeafterlogic:route-change", onRoute);
  small.addEventListener?.("change", () => sync());
  motion.addEventListener?.("change", () => {
    if (motion.matches) videos.forEach(video => video.pause());
    else { active.clear(); sync(); }
  });
  sync();
})();