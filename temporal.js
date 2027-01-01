// Temporal Displacement · LifeAfterLogic
(() => {
  const field = document.getElementById('time-field');
  if (!field) return;
  const video = field.querySelector('video');
  const canvas = field.querySelector('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let wanted = !reduced.matches;
  let pointer = null;
  let bounds;

  // Hold a single exposure in register with the playing film. Only the
  // feathered mask follows the gesture, so static details stay sharp.
  function position(event) {
    canvas.style.setProperty('--x', (event.clientX - bounds.left) + 'px');
    canvas.style.setProperty('--y', (event.clientY - bounds.top) + 'px');
  }
  function release() {
    pointer = null;
    field.classList.remove('exposing');
  }
  field.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    if (video.paused) {
      wanted = true;
      play();
      return;
    }
    if (video.readyState < 2) return;
    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }
    const ctx = canvas.getContext('2d', {alpha:false});
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    bounds = field.getBoundingClientRect();
    pointer = event.pointerId;
    field.setPointerCapture(pointer);
    position(event);
    field.classList.add('exposing');
  });
  field.addEventListener('pointermove', event => {
    if (event.pointerId === pointer) position(event);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    field.addEventListener(type, event => {
      if (event.pointerId === pointer) release();
    });
  }
  addEventListener('blur', release);
  addEventListener('resize', release);

  function sync() {
    field.setAttribute('aria-pressed', String(!video.paused));
  }
  function play() {
    release();
    if (wanted && !document.hidden) video.play().catch(sync);
    else video.pause();
  }
  function togglePlayback() {
    wanted = video.paused;
    play();
  }
  document.addEventListener('keydown', event => {
    if (event.target !== field && !(event.target === document.body && event.key === ' ')) return;
    if (!event.repeat && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
      togglePlayback();
    }
  });
  field.addEventListener('click', event => {
    if (event.detail === 0) togglePlayback();
  });
  video.addEventListener('playing', sync);
  video.addEventListener('pause', sync);
  document.addEventListener('visibilitychange', play);
  reduced.addEventListener('change', () => { wanted = !reduced.matches; play(); });
  sync();
  video.muted = true;
  video.defaultPlaybackRate = .8;
  video.src = 'https://lifeafterlogic.com/media/experiments/phone/' +
    (innerHeight > innerWidth ? 'highstreet-mobile.mp4' : 'mismemories-hero.mp4');
  play();
})();
