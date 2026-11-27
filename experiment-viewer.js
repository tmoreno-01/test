/* LifeAfterLogic — interactive Gaussian-splat homepage
   Six public 3D captures arranged as a slowly orbiting spatial study.
   The scene data remains volumetric; no video panels or image cards are used. */
(() => {
  "use strict";

  const home = document.getElementById("home");
  const canvasRoot = document.getElementById("spatial-canvas-root");
  const errorBox = document.getElementById("spatial-error");
  if (!home || !canvasRoot || !errorBox) return;
  const signal = name => window.dispatchEvent(new Event("lifeafterlogic:" + name));
  const mode = new URLSearchParams(location.search).get("mode") || "project";
  const parentMessage = data => { if (parent !== window) parent.postMessage({source:"lal-gaussian-media", ...data}, location.origin); };
  const pause = ms => new Promise(r=>setTimeout(r,ms));
  const nextFrame = () => new Promise(r=>requestAnimationFrame(r));

  const captures = [
    { id: "3582f3b0-565e-443f-9165-3571c0721fbc", scale: .62, y: -.14, tilt: -.035 },
    { id: "1a487b86-38a7-466d-856b-5d9ad2f84fab", scale: .64, y: .22, tilt: .045 },
    { id: "b101171b-cf5f-4669-ab44-d9fa39e69898", scale: .60, y: -.28, tilt: .025 },
    { id: "9c6e8bac-3b79-4f39-a605-58999d33c33c", scale: .72, y: .30, tilt: -.055 },
    { id: "94f2efd7-f65d-4b7f-b455-536e95643bad", scale: .60, y: -.10, tilt: .035 },
    { id: "3adabd81-8ef0-4257-92cb-a2929ef8aa8a", scale: .68, y: .16, tilt: -.025 }
  ];

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let active = null;
  let loading = false;
  let generation = 0;

  function isHomeVisible() {
    return !home.hidden;
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    console.warn(message);
    parentMessage({type:"error",message});
  }

  function disposeActive() {
    if (!active) return;
    const state = active;
    active = null;
    state.disposed = true;
    if (state.raf) cancelAnimationFrame(state.raf);
    clearTimeout(state.loadingTimeout);
    window.removeEventListener("resize", state.resize);
    document.removeEventListener("visibilitychange", state.visibility);
    window.removeEventListener("lifeafterlogic:theme-change", state.theme);
    if (state.viewport) window.removeEventListener("message", state.viewport);
    state.controls.dispose();
    state.splats.forEach(splat => {
      try { splat.dispose(); } catch (_) {}
    });
    state.clearGpuQueue?.();
    state.renderer.renderLists?.dispose();
    state.renderer.dispose();
    state.renderer.domElement.remove();
    canvasRoot.replaceChildren();
  }

  async function startViewer(token) {
    const [THREE, controlsModule, lumaModule] = await Promise.all([
      import("three"),
      import("three/addons/controls/OrbitControls.js"),
      import("@lumaai/luma-web")
    ]);
    if (token !== generation || !isHomeVisible()) return;

    const { OrbitControls } = controlsModule;
    const { LumaSplatsThree } = lumaModule;
    const scene = new THREE.Scene();
    const backgroundColor = () => document.documentElement.dataset.theme === "dark" ? 0x030303 : 0xffffff;
    scene.background = new THREE.Color(backgroundColor());

    const camera = new THREE.PerspectiveCamera(43, window.innerWidth / window.innerHeight, .05, 120);
    camera.position.set(2.55, 1.55, 9.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.15 : 1.45));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(backgroundColor(), 1);
    renderer.domElement.setAttribute("aria-label", "Interactive Gaussian splat scenes. Drag to orbit and scroll to zoom.");
    canvasRoot.replaceChildren(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.dampingFactor = .055;
    controls.enablePan = true;
    controls.enabled = mode === "project";
    controls.minDistance = 5.2;
    controls.maxDistance = 15.5;
    controls.minPolarAngle = .35;
    controls.maxPolarAngle = Math.PI - .35;
    controls.rotateSpeed = .48;
    controls.zoomSpeed = .62;
    controls.panSpeed = .45;

    const orbit = new THREE.Group();
    scene.add(orbit);

    const state = {
      renderer, controls, splats: [], raf: 0, disposed: false,
      loadingTimeout: 0, resize: null, visibility: null, theme: null
    };
    active = state;

    let nextIndex = 0;
    let inFlight = 0;
    let completed = 0;
    let failed = 0;
    let revealed = false;
    let capturing = false;
    let settledAll = false;
    function revealScene() {
      if (revealed || state.disposed) return;
      revealed = true;
      signal("spatial-ready");
    }
    state.theme = () => {
      scene.background.set(backgroundColor());
      renderer.setClearColor(backgroundColor(), 1);
      needsRender = true;
    };
    window.addEventListener("lifeafterlogic:theme-change", state.theme);
    let interacting = false;
    let lastInteraction = 0;
    let lastCameraChange = performance.now();
    let lastRenderedAt = 0, nextDue = 0;
    let needsRender = true;
    const gl = renderer.getContext();
    const gpuQueue = [];
    let useFences = renderer.capabilities.isWebGL2 && typeof gl.fenceSync === "function";
    // Never block the main thread waiting for the GPU. Limit outstanding work
    // instead of reducing splat count, render resolution, or shader quality.
    function clearGpuQueue() {
      for (const fence of gpuQueue.splice(0)) { try { gl.deleteSync(fence); } catch (_) {} }
    }
    state.clearGpuQueue = clearGpuQueue;
    function gpuAvailable() {
      if (!useFences) return true;
      try {
        while (gpuQueue.length) {
          const result = gl.clientWaitSync(gpuQueue[0], 0, 0);
          if (result === gl.TIMEOUT_EXPIRED) break;
          if (result === gl.WAIT_FAILED) { useFences = false; clearGpuQueue(); return true; }
          gl.deleteSync(gpuQueue.shift());
        }
        return gpuQueue.length < 2;
      } catch (_) { useFences = false; clearGpuQueue(); return true; }
    }
    function submitFrame() {
      if (!useFences) return;
      try {
        const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (fence) gpuQueue.push(fence);
        else { useFences = false; clearGpuQueue(); }
      } catch (_) { useFences = false; clearGpuQueue(); }
    }
    controls.addEventListener("change", () => { lastCameraChange = performance.now(); needsRender = true; });

    function updateProgress() {
      // Show the artwork when at least one capture is ready, or all attempts have settled.
      if (completed > failed || completed === captures.length) revealScene();
      if (completed === captures.length) {
        settledAll = true;
        clearTimeout(state.loadingTimeout);
        if (failed) showError(failed + " public captures could not load.");
      }
    }

    function finishCapture(error) {
      if (state.disposed) return;
      inFlight = Math.max(0, inFlight - 1);
      completed++;
      needsRender = true;
      if (error) failed++;
      updateProgress();
      loadQueue();
    }

    function addCapture(item, index) {
      const angle = (index / captures.length) * Math.PI * 2;
      const holder = new THREE.Group();
      holder.position.set(Math.sin(angle) * 4.25, item.y, Math.cos(angle) * 4.25);
      holder.rotation.y = angle + Math.PI;
      holder.rotation.x = item.tilt;
      holder.rotation.z = (index % 2 ? 1 : -1) * .025;
      holder.scale.setScalar(item.scale);
      orbit.add(holder);

      const splat = new LumaSplatsThree({
        source: "https://lumalabs.ai/capture/" + item.id,
        loadingAnimationEnabled: false,
        particleRevealEnabled: false,
        enableThreeShaderIntegration: false
      });
      state.splats.push(splat);
      let settled = false;
      const settle = error => {
        if (settled) return;
        settled = true;
        finishCapture(error);
      };
      splat.onLoad = () => settle(null);
      splat.onError = error => {
        console.warn("Gaussian capture failed to load", item.id, error);
        settle(error || new Error("Capture failed"));
      };
      holder.add(splat);
    }

    function loadQueue() {
      if (state.disposed) return;
      while (inFlight < 2 && nextIndex < captures.length) {
        const index = nextIndex++;
        inFlight++;
        try {
          addCapture(captures[index], index);
        } catch (error) {
          console.warn("Could not initialise Gaussian capture", error);
          finishCapture(error);
        }
      }
    }

    let inViewport = true;
    let mediaFinished = false;
    state.viewport = event => {
      if (event.origin !== location.origin || event.source !== parent || event.data?.source !== "lal-gaussian-parent") return;
      inViewport = event.data.visible !== false;
      if (mediaFinished && !inViewport) {
        if (state.raf) cancelAnimationFrame(state.raf);
        state.raf = 0;
      } else if (!state.raf && !document.hidden && !state.disposed) {
        lastRenderedAt = 0; nextDue = 0; needsRender = true; animate();
      }
    };
    window.addEventListener("message", state.viewport);
    function animate(now = performance.now()) {
      state.raf = 0;
      if (state.disposed || document.hidden || (mediaFinished && (mode === "tile" || !inViewport)) || gl.isContextLost()) return;
      state.raf = requestAnimationFrame(animate);
      const moving = mode === "project" && !capturing && !reducedMotion.matches && !interacting && now - lastInteraction > 4200;
      const responsive = interacting || now - lastCameraChange < 500;
      const loadingScene = completed < captures.length;
      // During interaction, follow display refresh as GPU capacity allows.
      // During the slow automatic orbit, avoid redundant high-refresh rendering.
      const interval = mode === "render" || capturing ? 0 : responsive ? 0 : moving || loadingScene ? 1000/60 : 1000/15;
      if (!needsRender && now + 1 < nextDue) return;
      if (!gpuAvailable()) return;
      const delta = lastRenderedAt ? Math.min((now - lastRenderedAt)/1000, .10) : 0;
      lastRenderedAt = now;
      nextDue = interval ? Math.max(now - interval, nextDue) + interval : now;
      if (moving) orbit.rotation.y += delta * .035;
      needsRender = false;
      controls.update();
      renderer.render(scene, camera);
      submitFrame();
    }

    controls.addEventListener("start", () => {
      interacting = true;
      needsRender = true;
      lastInteraction = performance.now();
    });
    controls.addEventListener("end", () => {
      interacting = false;
      needsRender = true;
      lastInteraction = performance.now();
    });

    state.resize = () => {
      if (state.disposed) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.15 : 1.45));
      renderer.setSize(window.innerWidth, window.innerHeight);
      needsRender = true;
      nextDue = 0;
    };
    state.visibility = () => {
      if (document.hidden) {
        if (state.raf) cancelAnimationFrame(state.raf);
        state.raf = 0;
      } else if (!state.disposed && !state.raf) {
        lastRenderedAt = 0;
        nextDue = 0;
        needsRender = true;
        animate();
      }
    };
    window.addEventListener("resize", state.resize, { passive: true });
    document.addEventListener("visibilitychange", state.visibility);
    renderer.domElement.addEventListener("webglcontextlost", event => {
      event.preventDefault();
      if (state.disposed) return;
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
      clearGpuQueue();
      showError("The graphics context was interrupted. Refresh the page to reload the spatial scenes.");
    }, false);

    state.loadingTimeout = window.setTimeout(() => {
      if (!state.disposed && completed < captures.length) {
        revealScene();
        showError("Some spatial captures are still loading.");
      }
    }, 26000);

    const poses = [[.27,.16,9.7],[1.12,.27,10.6],[2.24,.09,8.4],[3.02,.38,11.6],[4.1,-.12,9.4],[5.12,.58,12],[5.8,.12,7.8],[.6,.72,13.0]];
    async function setPose(az,el,dist,delay=220) {
      orbit.rotation.y = 0;
      controls.target.set(0,0,0);
      camera.position.set(Math.sin(az)*Math.cos(el)*dist,Math.sin(el)*dist,Math.cos(az)*Math.cos(el)*dist);
      controls.update();
      renderer.render(scene,camera);
      await pause(delay);
      await nextFrame();
      renderer.render(scene,camera);
    }
    async function imageAt(az,el,dist,delay=260) {
      await setPose(az,el,dist,delay);
      return renderer.domElement.toDataURL("image/webp",.88);
    }
    window.spatialMedia = {
      get ready(){return settledAll && completed>failed;},
      get loaded(){return completed-failed;},
      get settled(){return settledAll;},
      get poses(){return poses;},
      async still(index){capturing=true;return imageAt(...poses[index]);},
      async frame(angle){capturing=true;await setPose(angle,.20,10.1,80);},
      async begin(){capturing=true;controls.enabled=false;},
      end(){capturing=false;controls.enabled=mode==="project";}
    };
    async function publishImages(){
      if(mode==="render")return;
      const started=Date.now();
      while(!state.disposed && !settledAll && Date.now()-started<35000)await pause(250);
      if(state.disposed||completed===failed){parentMessage({type:"error",message:"No capture ready"});return;}
      capturing=true; controls.enabled=false;
      const savedPosition=camera.position.clone(), savedTarget=controls.target.clone(), savedRotation=orbit.rotation.y;
      try {
        if(mode==="tile"){
          parentMessage({type:"cover",data:await imageAt(...poses[0])});
        } else {
          for(let i=0;i<poses.length&&!state.disposed;i++){
            const data=await imageAt(...poses[i]);
            parentMessage({type:"still",index:i,data});
            if(i===0)parentMessage({type:"cover",data});
          }
        }
      }catch(error){parentMessage({type:"error",message:String(error)});}
      finally{
        if(!state.disposed){
          camera.position.copy(savedPosition);controls.target.copy(savedTarget);orbit.rotation.y=savedRotation;controls.update();capturing=false;controls.enabled=mode==="project";
          mediaFinished = true;
          parentMessage({type:"ready"});
        }
      }
      if((mode==="tile" || !inViewport)&&!state.disposed){cancelAnimationFrame(state.raf);state.raf=0;}
    }
    updateProgress();
    loadQueue();
    animate();
    publishImages();
  }

  async function syncViewer() {
    if (!isHomeVisible()) {
      ++generation;
      disposeActive();
      return;
    }
    if (active || loading) return;
    const token = ++generation;
    loading = true;
    errorBox.hidden = true;
    signal("spatial-loading");
    try {
      await startViewer(token);
    } catch (error) {
      console.error("LifeAfterLogic spatial homepage failed to initialise", error);
      if (token === generation && isHomeVisible()) {
        disposeActive();
        signal("spatial-ready");
        showError("The 3D viewer could not start in this browser. Try refreshing or using a browser with WebGL enabled.");
      }
    } finally {
      loading = false;
      if (token !== generation && isHomeVisible() && !active) syncViewer();
    }
  }

  window.addEventListener("lifeafterlogic:route-change", syncViewer);
  syncViewer();
})();
