import { bindExactVideoPoster } from './video-posters.js?v=1';
// Renditions are in the markup so a phone can start the hero without a manifest request.
export function manageFilmPlayback(section, videos, hero) {
  const mobile = matchMedia('(max-width:700px), (pointer:coarse) and (max-height:540px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)');
  const states = new Map(videos.map(video => [video, {
    ratio: 0, active: false, releasedAt: 0, timer: 0, failed: new Set(), nativeFull: false
  }]));
  let preferred = null;
  function fullscreen(video) {
    return states.get(video).nativeFull || document.fullscreenElement === video ||
      document.webkitFullscreenElement === video || document.pictureInPictureElement === video;
  }
  function attach(video) {
    if (video.hasAttribute('src')) return;
    const state = states.get(video);
    const { source, mobile: phone } = video.dataset;
    const url = [mobile.matches && phone, source].find(url => url && !state.failed.has(url));
    if (url) {
      video.preload = 'auto';
      video.src = url;
    }
  }
  function release(video) {
    const state = states.get(video);
    clearTimeout(state.timer);
    state.timer = 0;
    state.active = false;
    if (video.hasAttribute('src')) {
      if (video.readyState >= 1) state.releasedAt = video.currentTime;
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
  }
  function sync() {
    const ranked = videos.filter(video => {
      const state = states.get(video);
      return fullscreen(video) || (!document.hidden && !section.hidden && state.ratio > 0.05);
    });
    ranked.sort((a,b) => Number(fullscreen(b)) - Number(fullscreen(a)) ||
      Number(b === preferred) - Number(a === preferred) ||
      Number(b === hero) - Number(a === hero) || states.get(b).ratio - states.get(a).ratio);
    const waitForHero = ranked[0] === hero && !hero.readyState &&
      !states.get(hero).failed.has(hero.dataset.source);
    const limit = waitForHero ? 1 : mobile.matches ? 2 : 4;
    const playing = new Set(ranked.filter(video => !video.hasAttribute('data-collage-loop')).slice(0, limit));
    if (!waitForHero) for (const video of ranked) if (video.hasAttribute('data-collage-loop')) playing.add(video);
    for (const video of videos) {
      const state = states.get(video);
      if (playing.has(video)) {
        clearTimeout(state.timer);
        state.timer = 0;
        attach(video);
        if (!state.active && video.hasAttribute('src') && !reducedMotion.matches) {
          video.play().catch(() => {});
        }
        state.active = true;
      } else {
        if (state.active) video.pause();
        state.active = false;
        if (!video.hasAttribute('src')) continue;
        if (section.hidden) release(video);
        else if (!state.timer) state.timer = setTimeout(() => release(video), 12000);
      }
    }
  }
  function measure() {
    for (const video of videos) {
      const box = video.getBoundingClientRect();
      const visible = Math.max(0, Math.min(box.bottom, innerHeight) - Math.max(0, box.top));
      states.get(video).ratio = box.height ? visible / box.height : 0;
    }
    sync();
  }
  for (const video of videos) {
    const state = states.get(video);
    bindExactVideoPoster(video);
    video.defaultMuted = video.muted = true;
    video.playsInline = true;
    video.addEventListener('loadedmetadata', () => {
      const position = state.releasedAt;
      state.releasedAt = 0;
      if (position > 0 && position < video.duration) video.currentTime = position;
    });
    video.addEventListener('error', () => {
      const url = video.getAttribute('src');
      if (!url) return;
      state.failed.add(url);
      release(video);
      sync();
    });
    video.addEventListener('pointerdown', () => {
      preferred = video;
      state.failed.clear();
      sync();
    });
    video.addEventListener('webkitbeginfullscreen', () => { state.nativeFull = true; sync(); });
    video.addEventListener('webkitendfullscreen', () => { state.nativeFull = false; measure(); });
    video.addEventListener('enterpictureinpicture', sync);
    video.addEventListener('leavepictureinpicture', measure);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) states.get(entry.target).ratio = entry.intersectionRatio;
      sync();
    }, {threshold: [0, .05, .1, .25, .5, .75, 1]});
    videos.forEach(video => observer.observe(video));
  } else window.addEventListener('scroll', measure, {passive: true});
  document.addEventListener('visibilitychange', sync);
  hero?.addEventListener('loadeddata', sync);
  document.addEventListener('fullscreenchange', () => {
    const video = document.fullscreenElement;
    const state = states.get(video);
    // The standard fullscreen API keeps the same element on screen during a source change.
    // Leave native iPhone fullscreen and picture-in-picture on their existing decoder.
    if (state && video.getAttribute('src') === video.dataset.mobile &&
        !state.failed.has(video.dataset.source) && !navigator.connection?.saveData) {
      const resume = !video.paused;
      state.releasedAt = video.currentTime;
      video.src = video.dataset.source;
      if (resume) video.play().catch(() => {});
    }
    measure();
  });
  document.addEventListener('webkitfullscreenchange', measure);
  window.addEventListener('lifeafterlogic:route-change', measure);
  window.addEventListener('pagehide', () => videos.forEach(release));
  window.addEventListener('pageshow', measure);
  mobile.addEventListener?.('change', measure);
  reducedMotion.addEventListener?.('change', () => {
    for (const video of videos) {
      states.get(video).active = false;
      if (reducedMotion.matches) video.pause();
    }
    sync();
  });
  measure();
}
