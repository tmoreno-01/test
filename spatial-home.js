/* LifeAfterLogic — interactive Gaussian-splat homepage
   Ten public 3D captures, with a six-capture composition on touch devices.
   The scene data remains volumetric; no video panels or image cards are used. */
(() => {
  "use strict";

  const home = document.getElementById("home");
  const canvasRoot = document.getElementById("spatial-canvas-root");
  const errorBox = document.getElementById("spatial-error");
  if (!home || !canvasRoot || !errorBox) return;
  const signal = name => window.dispatchEvent(new Event("lifeafterlogic:" + name));

  const originalCaptures = [
    { id: "3582f3b0-565e-443f-9165-3571c0721fbc", scale: .33852, y: -.14, tilt: -.035 },
    { id: "1a487b86-38a7-466d-856b-5d9ad2f84fab", scale: .64, y: .22, tilt: .045 },
    { id: "b101171b-cf5f-4669-ab44-d9fa39e69898", scale: .4536, y: -.28, tilt: .025 },
    { id: "9c6e8bac-3b79-4f39-a605-58999d33c33c", scale: .72, y: .30, tilt: -.055 },
    { id: "94f2efd7-f65d-4b7f-b455-536e95643bad", scale: .4536, y: -.10, tilt: .035 },
    { id: "3adabd81-8ef0-4257-92cb-a2929ef8aa8a", scale: .68, y: .16, tilt: -.025 }
,
    { id: "a2b66f9e-d157-4037-8e46-9a90062de171", scale: 0.368 },
    { id: "cda9d556-cf29-4f2d-b402-b971e1a08773", scale: 0.189 },
    { id: "184d8b07-f374-4831-a6df-8e747e7ffc48", scale: 0.22 },
    { id: "cf77b996-5ec4-48fc-b1d6-7aa620dd163c", scale: 0.39, showNearbyWall: true },

  ];

  // Never fill missing slots with duplicate captures.
  const seen = new Set(originalCaptures.map(c=>c.id.toLowerCase()));
  const overrides = new URLSearchParams(location.search).getAll("capture").map(value=>{
    const m=value.match(/^(?:https:\/\/lumalabs\.ai\/capture\/)?([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/i);
    return m ? m[1].toLowerCase() : null;
  }).filter(id=>{if(!id||seen.has(id))return false;seen.add(id);return true;}).slice(0,6);
  const extras = overrides.map((id,j)=>({
    id, scale:[.46,.54,.48,.58,.44,.52][j],
    y:[1.18,.92,1.42,1.05,1.25,.84][j],
    tilt:[.11,-.08,.06,-.13,.09,-.05][j], outer:true
  }));
  const countLabel = document.getElementById("capture-count");
  if(countLabel)countLabel.textContent = "Loading graffiti captures…";
  const touchDevice = matchMedia("(any-pointer: coarse)").matches;
  const isIPhone = /iPhone/.test(navigator.userAgent);
  const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const socialWebview = appleMobile && /Instagram|FBAN|FBAV|FB_IAB|FBSS/i.test(navigator.userAgent);
  const debugStartup = new URLSearchParams(location.search).has("perf");
  const profileMark = name => {if(debugStartup)performance.mark("lal-profile:"+name);};
  profileMark("viewer-script");
  function startupStage(stage) {
    if(debugStartup)window.dispatchEvent(new CustomEvent("lifeafterlogic:startup-stage",{detail:stage+" · "+Math.round(performance.now())+"ms"}));
  }
  const forceSix = new URLSearchParams(location.search).get("count") === "6";
  // Keep the original six-capture composition on touch devices; desktop retains all ten.
  const captures = touchDevice || appleMobile || forceSix ? originalCaptures.slice(0, 6) : originalCaptures;
  const includeAlley = !appleMobile && !matchMedia("(pointer: coarse)").matches &&
    new URLSearchParams(location.search).get("count") !== "6";
  const localSlots = includeAlley ? [{id:"f0137e7f",name:"Freeman Alley",author:"matousekfoto",url:"https://superspl.at/scene/f0137e7f",licensed:true}] : [];
  // A new spatial composition, not just a shuffled ring. Each model is
  // assigned a fresh size role independently of identity on every reload.
  const random=()=>Math.random(),between=(a,b)=>a+(b-a)*random();
  const targetCount=captures.length+localSlots.length;
  const modes=["broken orbit","dense cluster","wide constellation","layered islands"];
  let choices = modes;
  const layoutKey = "lifeafterlogic.home.layout";
  try { choices = modes.filter(name => name !== sessionStorage.getItem(layoutKey)); } catch {}
  const mode = choices[Math.floor(random()*choices.length)];
  try { sessionStorage.setItem(layoutKey, mode); } catch {}
  const phase=between(0,Math.PI*2),orbitSpeed=.035;
  const layoutTilt=0;
  // Vary the overall composition scale too, rather than always having the
  // same size distribution. Keep a reasonable floor for secondary pieces.
  const scaleMood=between(.92,1.38);
  const roles=Array.from({length:targetCount},(_,i)=>
    (i<2?between(2.65,4.35):i<5?between(1.90,3.50):between(1.25,2.55))*scaleMood);
  
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  shuffle(roles);
  const order=shuffle(Array.from({length:targetCount},(_,i)=>i));
  const horizontalStretch = between(.78, 1.28);
  const heightPhase = between(0, Math.PI * 2);
  const heightAmplitude = between(.12, .55);
  const spread = random() < .35 ? between(1.16, 1.36) : between(.94, 1.10);
  const gaps = Array.from({length: targetCount}, () => between(.7, 1.5));
  const totalGap = gaps.reduce((sum, gap) => sum + gap, 0);
  let nextAngle = phase;
  const angles = gaps.map(gap => {
    const angle = nextAngle;
    nextAngle += 2 * Math.PI * gap / totalGap;
    return angle;
  });
  function makePose(i){
    const k=order[i%targetCount],a=angles[k];
    let radius,y,x,z;
    if(mode==="dense cluster"){radius=between(1.6,3.2);y=between(-.46,.46);}
    else if(mode==="wide constellation"){radius=between(2.5,4.4);y=between(-.70,.70);}
    else if(mode==="layered islands"){radius=k%3===0?between(1.4,2.4):between(2.8,4.1);y=between(-.58,.58);}
    else{radius=between(2.4,4.0);y=between(-.42,.42);}
    radius *= spread * between(.94, 1.08);
    y += Math.sin(a + heightPhase) * heightAmplitude;
    x=Math.sin(a)*radius*horizontalStretch;z=Math.cos(a)*radius/horizontalStretch;
    return {x,y,z,yaw:a+Math.PI+between(-1.18,1.18),pitch:between(-.21,.21),roll:between(-.18,.18),scale:roles[i%targetCount]};
  }
  const poses=Array.from({length:targetCount},(_,i)=>makePose(i));
  const pipesIndex = captures.findIndex(item => item.id === "a2b66f9e-d157-4037-8e46-9a90062de171");
  if (pipesIndex >= 0) {
    // The shared pose already varies yaw around the inward-facing direction.
    poses[pipesIndex].yaw += random() < .70 ? Math.PI : between(-Math.PI, Math.PI);
  }
  // Keep the lamp closer to the middle of the orbit so the walls pass in front more often.
  const lampPose = poses[captures.findIndex(item => item.id === "9c6e8bac-3b79-4f39-a605-58999d33c33c")];
  const lampRadius = between(.38, .90);
  lampPose.x *= lampRadius;
  lampPose.z *= lampRadius;
  lampPose.y += between(-.32, .32);
  function captureScale(id,role){
    // Small foreground-only lamp-post accent.
    if(id==="9c6e8bac-3b79-4f39-a605-58999d33c33c"){
      return random()<.18 ? between(1.95,2.55) : between(.95,1.95);
    }
    // The alley's narrow geometry needs a substantial footprint.
    if(id==="f0137e7f")return 1.35*Math.min(6.2,Math.max(3.1,role*between(1.28,1.62)));
    if(id==="suvilahti-skatepark")return .512*Math.min(4.6,Math.max(3.6,role*1.55));
    if(id==="f4897475") return between(.22, .34);
    const base = Math.min(5.35,role*between(.96,1.20));
    if (id === "cf77b996-5ec4-48fc-b1d6-7aa620dd163c") {
      const variation = random() < .35 ? between(1.30, 1.45) : between(.85, 1.12);
      return base * variation;
    }
    return base;
  }
  // Sample each model's scale once: opening camera selection and loading
  // must use the very same random composition.
  const assignedScales=new Map([...captures,...localSlots].map((item,i)=>[
    item.id,captureScale(item.id,poses[i].scale)*(item.scale?item.scale*1.40:1)
  ]));
  // Cheap projected wall proxies choose a strong opening view before any
  // models stream in. They are framing estimates, not asset bounding boxes.
  // No extra fetches, render passes or GPU readbacks are needed.
  function openingView(aspect){
    const aspectFactor=Math.max(1,.66/aspect),vertical=Math.tan(43*Math.PI/360);
    const samples=[...captures,...localSlots].map((item,i)=>{
      const lamp=item.id==="9c6e8bac-3b79-4f39-a605-58999d33c33c",alley=item.id==="f0137e7f",artillery=item.id==="f4897475";
      return {pose:poses[i],scale:assignedScales.get(item.id),w:lamp?1.12:alley?2.65:artillery?2.75:1.95,h:lamp?1.65:alley?1.55:artillery?1.75:1.35,lamp};
    });
    const candidates=[],start=between(0,Math.PI*2);
    // Exact same sample grid; avoid repeated per-pixel callback scans.
    const gridX=Array.from({length:20},(_,i)=>(i+.5)/10-1);
    const gridY=Array.from({length:12},(_,i)=>(i+.5)/6-1);
    const rows=new Uint32Array(12);
    // Count coverage with integer masks, preserving the exact original sample grid.
    const popcount=n=>{n=n-((n>>>1)&0x55555555);n=(n&0x33333333)+((n>>>2)&0x33333333);return (((n+(n>>>4))&0x0f0f0f0f)*0x01010101)>>>24;};
    let centerMask=0,edgeMask=0;
    for(let ix=0;ix<20;ix++){
      if(Math.abs(gridX[ix])<.75)centerMask|=1<<ix;
      if(Math.abs(gridX[ix])>.85)edgeMask|=1<<ix;
    }
    const fullMask=(1<<20)-1;
    const centerRows=gridY.map(y=>Math.abs(y)<.66?centerMask:0);
    const edgeRows=gridY.map(y=>Math.abs(y)>.83?fullMask:edgeMask);
    const centerTotal=centerRows.reduce((sum,mask)=>sum+popcount(mask),0);
    const edgeTotal=edgeRows.reduce((sum,mask)=>sum+popcount(mask),0);
    for(let i=0;i<24;i++){
      const angle=start+i*Math.PI*2/24;
      for(const distance of [9.2,10,10.8,11.6,12.4,13.2,14,14.8,15.6].map(x=>x*aspectFactor)){
        const cx=Math.sin(angle)*distance,cz=Math.cos(angle)*distance,cy=distance*.30;
        const l=Math.hypot(distance,cy),sin=Math.sin(angle),cos=Math.cos(angle);
        const rects=[];let penalty=0;
        for(const o of samples){
          const {pose:q,scale,w,h}=o;
          const dx=q.x-cx,dy=q.y-cy,dz=q.z-cz;
          const depth=(-dx*sin*distance-dy*cy-dz*cos*distance)/l;
          if(depth<1.6){penalty+=1.5;continue;}
          const x=(dx*cos-dz*sin)/(depth*vertical*aspect);
          const y=(-dx*sin*cy+dy*distance-dz*cos*cy)/(l*depth*vertical);
          const face=Math.max(.16,Math.abs(Math.cos(q.yaw-angle)));
          const hw=scale*w*face/(2*depth*vertical*aspect),hh=scale*h/(2*depth*vertical);
          rects.push({x,y,hw,hh,depth,lamp:o.lamp});
          // Avoid a single giant foreground fragment overwhelming the opening.
          penalty+=Math.max(0,hw-1.15)*.07+Math.max(0,hh-1.15)*.07;
        }
        const lampRect = rects.find(r => r.lamp);
        if (lampRect) {
          for (const wall of rects) {
            if (wall.depth <= lampRect.depth) continue;
            const w = Math.max(0, Math.min(1,lampRect.x+lampRect.hw,wall.x+wall.hw)-Math.max(-1,lampRect.x-lampRect.hw,wall.x-wall.hw));
            const h = Math.max(0, Math.min(1,lampRect.y+lampRect.hh,wall.y+wall.hh)-Math.max(-1,lampRect.y-lampRect.hh,wall.y-wall.hh));
            penalty += .45*w*h;
          }
        }
        rows.fill(0);
        for(const r of rects){
          let mask=0;
          for(let ix=0;ix<20;ix++)if(Math.abs(gridX[ix]-r.x)<=r.hw)mask|=1<<ix;
          if(mask)for(let iy=0;iy<12;iy++)if(Math.abs(gridY[iy]-r.y)<=r.hh)rows[iy]|=mask;
        }
        let filled=0,centerFilled=0,edgeFilled=0;
        for(let iy=0;iy<12;iy++){
          const row=rows[iy];
          filled+=popcount(row);
          centerFilled+=popcount(row&centerRows[iy]);
          edgeFilled+=popcount(row&edgeRows[iy]);
        }
        const coverage=filled/240,central=centerFilled/centerTotal,edge=edgeFilled/edgeTotal;
        const score=central*1.20-Math.abs(coverage-.71)*2.35-Math.max(0,edge-.56)*.90-penalty-.018*Math.abs(distance/aspectFactor-10.4);
        candidates.push({angle,distance,score,coverage,central});
      }
    }
    candidates.sort((a,b)=>b.score-a.score);
    const best=candidates.filter(x=>x.score>=candidates[0].score-.065).slice(0,5);
    return best[Math.floor(random()*best.length)];
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let active = null;
  let loading = false;
  let pendingStartup=null;
  function disposePendingStartup(){
    if(!pendingStartup)return;
    for(const {splat} of pendingStartup.values()){
      try{splat.dispose();}catch(_){}
    }
    pendingStartup=null;
  }
  let generation = 0;

  function isHomeVisible() {
    return !home.hidden;
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    console.warn(message);
  }

  function disposeActive() {
    if (!active) return;
    const state = active;
    active = null;
    state.disposed = true;
    if (state.raf) cancelAnimationFrame(state.raf);
    clearTimeout(state.loadingTimeout);
    state.cancelLoading?.();
    window.removeEventListener("resize", state.resize);
    document.removeEventListener("visibilitychange", state.visibility);
    window.removeEventListener("lifeafterlogic:theme-change", state.theme);
    state.controls.dispose();
    state.splats.forEach(splat => {
      try { splat.dispose(); } catch (_) {}
    });
    if(state.sparkRenderer){
      try{state.sparkRenderer.removeFromParent();state.sparkRenderer.geometry.dispose();state.sparkRenderer.material.dispose();}catch(_){}
    }
    state.clearGpuQueue?.();
    state.renderer.renderLists?.dispose();
    state.renderer.dispose();
    state.renderer.domElement.remove();
    canvasRoot.replaceChildren();
  }

  async function startViewer(token) {
    profileMark("viewer-start");
    startupStage("Loading 3D libraries");
    const dependencies = window.__homeViewerDependencies || Promise.all([
      import("three"),
      import("three/addons/controls/OrbitControls.js"),
      import("@lumaai/luma-web").catch(() => import("https://cdn.jsdelivr.net/npm/@lumaai/luma-web@0.2.0/dist/library/luma-web.module.js"))
    ]);
    // Calculate the same opening view while the CDN modules are in flight.
    const readAspect=()=>(canvasRoot.clientWidth || window.innerWidth)/Math.max(1,canvasRoot.clientHeight || window.innerHeight);
    profileMark("layout-start");
    const initialAspect=readAspect(), initialOpening=openingView(initialAspect);
    profileMark("layout-end");
    performance.mark?.("lifeafterlogic:opening-view-ready");
    const [THREE, controlsModule, lumaModule] = await dependencies;
    profileMark("libraries-ready");
    performance.mark?.("lifeafterlogic:dependencies-ready");
    if (token !== generation || !isHomeVisible()) return;
    startupStage("Preparing WebGL");

    const { OrbitControls } = controlsModule;
    const { LumaSplatsThree, LumaSplatsSemantics } = lumaModule;
    const scene = new THREE.Scene();
    const backgroundColor = () => document.documentElement.dataset.theme === "dark" ? 0x030303 : 0xffffff;
    scene.background = new THREE.Color(backgroundColor());

    const camera = new THREE.PerspectiveCamera(43, readAspect(), .05, 120);
    const opening=camera.aspect===initialAspect?initialOpening:openingView(camera.aspect),cameraAngle=opening.angle,cameraDistance=opening.distance;
    camera.position.set(Math.sin(cameraAngle)*cameraDistance,cameraDistance*.30,Math.cos(cameraAngle)*cameraDistance);
    camera.lookAt(0, 0, 0);

    const directTouch=touchDevice||appleMobile;
    let solo=new URLSearchParams(location.search).get("solo");
    if(![...captures,...localSlots].some(x=>x.id===solo))solo=null;
    const lampId="9c6e8bac-3b79-4f39-a605-58999d33c33c";
    // Use the existing opening camera's projected wall estimates to choose
    // which captures to request first on every device. Original indices and
    // transforms remain unchanged, so loading order never changes layout.
    const captureOrder = captures.map((_,i)=>i);
    const timingKey=directTouch?"lifeafterlogic.capture-times.v1":"lifeafterlogic.capture-times.desktop.v1";
    let rememberedTimes={};
    {
      try{
        const raw=JSON.parse(localStorage.getItem(timingKey)||"{}");
        for(const item of captures){
          const ms=raw?.[item.id];
          if(Number.isFinite(ms)&&ms>0&&ms<120000)rememberedTimes[item.id]=ms;
        }
      }catch(_){}
    }
    {
      const sin=Math.sin(cameraAngle),cos=Math.cos(cameraAngle);
      const distance=cameraDistance,cy=distance*.30,len=Math.hypot(distance,cy);
      const vertical=Math.tan(43*Math.PI/360),aspect=camera.aspect;
      const scores=captures.map((item,i)=>{
        const q=poses[i],scale=assignedScales.get(item.id);
        const dx=q.x-sin*distance,dy=q.y-cy,dz=q.z-cos*distance;
        const depth=(-dx*sin*distance-dy*cy-dz*cos*distance)/len;
        if(depth<1.6)return -1;
        const x=(dx*cos-dz*sin)/(depth*vertical*aspect);
        const y=(-dx*sin*cy+dy*distance-dz*cos*cy)/(len*depth*vertical);
        const lamp=item.id===lampId;
        const hw=scale*(lamp?1.12:1.95)*Math.max(.16,Math.abs(Math.cos(q.yaw-cameraAngle)))/(2*depth*vertical*aspect);
        const hh=scale*(lamp?1.65:1.35)/(2*depth*vertical);
        const overlap=(center,half,edge)=>Math.max(0,Math.min(edge,center+half)-Math.max(-edge,center-half));
        const visible=overlap(x,hw,1)*overlap(y,hh,1);
        const central=overlap(x,hw,.75)*overlap(y,hh,.66);
        return visible+central*1.2+(solo===item.id?100:0);
      });
      // Prefer well-framed scans that this browser has previously decoded
      // quickly. The first historical pair receives a small cold-start bonus
      // if visible. The actual composition and scan data remain unchanged.
      const maxScore=Math.max(...scores);
      const rank=i=>{
        const score=scores[i];
        if(solo!==null||score<=0||maxScore<=0)return score;
        const relative=score/maxScore;
        const measured=rememberedTimes[captures[i].id];
        const speed=measured?Math.max(.35,Math.min(2,2200/measured)):1;
        return relative*(.7+.3*speed)+(directTouch&&i<2&&relative>=.5?.12:0);
      };
      captureOrder.sort((a,b)=>rank(b)-rank(a)||a-b);
    }
    // Diagnostic-only A/B. All artwork and normal request order stay intact.
    const lampLast=debugStartup&&new URLSearchParams(location.search).get("lamp")==="last";
    if(lampLast){
      const index=captureOrder.findIndex(i=>captures[i].id===lampId);
      if(index>=0)captureOrder.push(...captureOrder.splice(index,1));
    }
    const diagnosticStarts=debugStartup?new Map():null;
    // Two prioritised scans first, then widen the queue after the first reveal.
    function downloadLimit() {
      const connection=navigator.connection;
      const constrained=connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType||"");
      if(constrained||!revealed)return 2;
      return directTouch ? 3 : 4;
    }

    function makeSplat(item){
      return new LumaSplatsThree({
        source: "https://lumalabs.ai/capture/" + item.id,
        loadingAnimationEnabled: false,
        particleRevealEnabled: false,
        enableThreeShaderIntegration: false
      });
    }
    // The SDK accepts a capture URL without a renderer. Start the original
    // opening pair before WebGL context creation, texture allocation and
    // controls setup. Attach these same objects later; never fetch twice.
    const primed=new Map();
    pendingStartup=primed;
    // An arriving page can be temporarily hidden during browser
    // presentation. Prepare its initial scans immediately, even then.
    // Rendering still waits until the document is visible.
    const initiallyHidden=document.hidden;
    if(initiallyHidden)profileMark("startup-hidden");
    if(!document.prerendering){
      for(const index of captureOrder.slice(0,2)){
        const requestedAt=performance.now();
        try{
          const splat=makeSplat(captures[index]);
          const entry={splat,requestedAt,result:null};
          primed.set(index,entry);
          diagnosticStarts?.set(captures[index].id,requestedAt);
          splat.onLoad=()=>{entry.result={error:null};};
          splat.onError=error=>{entry.result={error:error||new Error("Capture failed")};};
        }catch(error){console.warn("Early capture initialisation unavailable",error);}
      }
    }
    performance.mark?.("lifeafterlogic:opening-requests-started");
    profileMark("webgl-start");
    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: "high-performance"
    });
    // Start at a useful resolution, then tune to the actual device under load.
    let quality = 1;
    const minQuality = touchDevice ? .68 : .58;
    let appliedRatio = 0;
    let viewWidth = 0, viewHeight = 0;
    function applyResolution(force = false) {
      const width = Math.max(1, canvasRoot.clientWidth || window.innerWidth);
      const height = Math.max(1, canvasRoot.clientHeight || window.innerHeight);
      // Limit fragment work on Retina phones and very large desktop displays.
      const pixelBudget = touchDevice ? 720000 : 2200000;
      const ceiling = Math.min(window.devicePixelRatio || 1, touchDevice ? 1.1 : 1.45, Math.sqrt(pixelBudget / (width * height)));
      const ratio = Math.max(isIPhone ? .78 : .35, Math.round(ceiling * quality * 20) / 20);
      if (force || width !== viewWidth || height !== viewHeight || Math.abs(ratio - appliedRatio) >= .049) {
        viewWidth = width; viewHeight = height; appliedRatio = ratio;
        renderer.setDrawingBufferSize(width, height, ratio);
      }
    }
    applyResolution(true);
    profileMark("webgl-end");
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(backgroundColor(), 1);
    renderer.domElement.setAttribute("aria-label", "Interactive Gaussian splat scenes. Drag to orbit and scroll to zoom.");
    canvasRoot.replaceChildren(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    // Touch gestures apply their full camera delta in OrbitControls' input handler.
    controls.enableDamping = !directTouch;
    // Shorter inertia tail makes drag/pan respond sooner and settle faster.
    controls.dampingFactor = .105;
    controls.enablePan = true;
    controls.minDistance = 3.0;
    controls.maxDistance = (Math.max(28,cameraDistance*1.8)) * 1.15;
    controls.minPolarAngle = .35;
    controls.maxPolarAngle = Math.PI - .35;
    controls.rotateSpeed = .48;
    controls.zoomSpeed = .62;
    controls.panSpeed = .45;

    const orbit = new THREE.Group();
    // Each fragment visits part of the space towards a neighbour, then returns.
    // Stagger the visits so temporary alignments travel through the composition.
    const motionTracks = poses.map((pose,index) => {
      const neighbour = poses[(index + 1) % poses.length];
      const reach = between(.12,.28);
      return {
        pose, dx:(neighbour.x-pose.x)*reach, dz:(neighbour.z-pose.z)*reach,
        lift:between(.12,.42), turn:between(.08,.26)*(random()<.5?-1:1),
        rate:between(.14,.32), phase:between(0,Math.PI*2),
        wavePhase:index*2*Math.PI/poses.length, holder:null
      };
    });
    let motionTime = 0;
    function moveFragments(delta) {
      motionTime += delta;
      for (const t of motionTracks) {
        if (!t.holder || !t.holder.visible) continue;
        const phase=t.phase+t.rate*motionTime;
        const drift=(Math.sin(phase)-Math.sin(t.phase))*.5;
        const wave=(Math.cos(t.wavePhase)-Math.cos(t.wavePhase+motionTime*.21))*.5;
        const p=t.pose;
        t.holder.position.set(p.x+t.dx*wave,p.y+t.lift*drift,p.z+t.dz*wave);
        t.holder.rotation.set(p.pitch+.045*wave,p.yaw+t.turn*drift,p.roll+.045*drift);
      }
    }
    scene.add(orbit);orbit.rotation.x=layoutTilt;

    const state = {
      renderer, controls, splats: [], raf: 0, disposed: false,
      loadingTimeout: 0, resize: null, visibility: null, theme: null,
      sparkRenderer: null, suspended: false
    };
    active = state;
    let needsRender = true;
    let hostedTimer=0,hostedAbort=null,pendingHosted=null;
    const localMeshes = new Map(), usedFiles = new Set(), lumaHolders=new Map();
    let originalLoaded=0;
    const cleanupEnabled=new URLSearchParams(location.search).get('cleanup')!=='off';
    function setCaptureFilter(splat,item){
      const id = item.id;
      if (item.showNearbyWall) {
        splat.semanticsMask = LumaSplatsSemantics.ALL;
        return;
      }
      if((cleanupEnabled||id===lampId)&&LumaSplatsSemantics?.FOREGROUND!==undefined)
        splat.semanticsMask=LumaSplatsSemantics.FOREGROUND;
    }
    function applySolo(){for(const [id,holder] of lumaHolders)holder.visible=solo===null||solo===id;for(const [i,entry] of localMeshes)entry.holder.visible=solo===null||solo===localSlots[i].id;needsRender=true;}
    // Freeman Alley by matousekfoto, CC BY 4.0. Reduced capture from https://superspl.at/scene/f0137e7f
    function prepareHostedInWorker(file,signal) {
      return new Promise((resolve,reject)=>{
        let worker;
        try{worker=new Worker("/test/gaussian-home-worker.js?v=home-smooth-3",{type:"module"});}
        catch(error){reject(error);return;}
        let settled=false;
        const finish=(error,prepared)=>{
          if(settled)return;settled=true;
          signal.removeEventListener("abort",abort);
          worker.terminate();
          if(error)reject(error);else resolve(prepared);
        };
        const abort=()=>finish(new Error("Hosted capture cancelled"));
        worker.onmessage=({data})=>data.ok?finish(null,data.prepared):finish(new Error(data.error));
        worker.onerror=event=>finish(new Error(event.message||"Gaussian worker unavailable"));
        worker.onmessageerror=()=>finish(new Error("Gaussian worker response unavailable"));
        signal.addEventListener("abort",abort,{once:true});
        if(signal.aborted){abort();return;}
        try{worker.postMessage({file,limit:320000,cleanup:cleanupEnabled});}
        catch(error){finish(error);}
      });
    }
    async function loadHostedModels() {
      hostedTimer=0;
      if(state.disposed||state.suspended||!includeAlley||hostedAbort||pendingHosted||localMeshes.size)return;
      const controller=new AbortController();hostedAbort=controller;
      try{
        const [response,gaussians]=await Promise.all([
          fetch("https://lifeafterlogic.com/media/freemanalley-high.ply",{signal:controller.signal}),
          import("/test/local-gaussians.js?v=home-smooth-3")
        ]);
        if(!response.ok)throw Error("Freeman Alley HTTP "+response.status);
        const file=await response.blob();
        if(state.disposed)return;
        let prepared;
        try{prepared=await prepareHostedInWorker(file,controller.signal);}
        catch(error){
          if(state.disposed||controller.signal.aborted)return;
          prepared=gaussians.prepareGaussianData(await gaussians.readPly(file,320000,cleanupEnabled),1,1);
        }
        if(state.disposed)return;
        pendingHosted={prepared,makePreparedGaussian:gaussians.makePreparedGaussian};
        needsRender=true;
      }catch(error){if(!state.disposed)console.warn("Freeman Alley unavailable",error);}
      finally{if(hostedAbort===controller)hostedAbort=null;}
    }
    function attachHosted(){
      if(!pendingHosted)return;
      const {prepared,makePreparedGaussian}=pendingHosted;pendingHosted=null;
      try{
        const poseIndex=captures.length,pose=poses[poseIndex];
        const mesh=makePreparedGaussian(THREE,prepared,"x-flip");
        const holder=new THREE.Group();
        holder.position.set(pose.x,pose.y,pose.z);
        holder.rotation.set(pose.pitch,pose.yaw,pose.roll);
        holder.scale.setScalar(assignedScales.get(localSlots[0].id));
        holder.add(mesh);orbit.add(holder);
        motionTracks[poseIndex].holder=holder;
        state.splats.push(mesh);
        localMeshes.set(0,{mesh,holder,poseIndex});
        applySolo();needsRender=true;updateProgress();
      }catch(error){if(!state.disposed)console.warn("Freeman Alley unavailable",error);}
    }

    let nextIndex = 0;
    let inFlight = 0;
    let completed = 0;
    let failed = 0;
    const captureTimings = [];
    let diagnosticPanel=null,diagnosticTimer=0,diagnosticFirstFrame=null,diagnosticAllDone=null,diagnosticOpened=null;
    let diagnosticFirstDecoded=null,diagnosticMaxRender=0,diagnosticFirstRender=null,diagnosticRevealCPU=null,diagnosticMethod=null;
    function markTime(name){
      const entries=performance.getEntriesByName("lal-profile:"+name,"mark");
      return entries.length?entries[entries.length-1].startTime:null;
    }
    function profileLines(){
      const ms=n=>n===null||!Number.isFinite(n)?"—":Math.round(n)+" ms";
      const diff=(a,b)=>a===null||b===null?null:Math.max(0,b-a);
      const nav=performance.getEntriesByType("navigation")[0];
      const importStart=markTime("imports-start");
      const ready=markTime("libraries-ready");
      const requestTimes=[...diagnosticStarts.values()];
      const firstRequest=requestTimes.length?Math.min(...requestTimes):null;
      const exactLogo=markTime("logo-gone")??diagnosticOpened;
      return [
        "STARTUP PROFILE (milliseconds)",
        "HTML first byte: "+ms(nav?.responseStart??null),
        "Library imports start: "+ms(importStart),
        "Three ready: "+ms(markTime("three-ready")),
        "OrbitControls ready: "+ms(markTime("controls-ready")),
        "Luma SDK ready: "+ms(markTime("luma-ready")),
        "All libraries ready: "+ms(ready),
        "Import elapsed: "+ms(diff(importStart,ready)),
        "Viewer script starts: "+ms(markTime("viewer-script")),
        "Camera layout CPU: "+ms(diff(markTime("layout-start"),markTime("layout-end"))),
        "Startup visibility: "+(initiallyHidden?"hidden":"visible"),
        "First visible: "+ms(markTime("first-visible")),
        "First scan requested: "+ms(firstRequest),
        "Queue to first request: "+ms(diff(markTime("queue-start"),firstRequest)),
        "WebGL setup CPU: "+ms(diff(markTime("webgl-start"),markTime("webgl-end"))),
        "Queue starts: "+ms(markTime("queue-start")),
        "Hidden renderer warmup: "+ms(diff(markTime("hidden-initial-frame-start"),markTime("hidden-initial-frame-end"))),
        "Hidden decoded warmup: "+ms(diff(markTime("hidden-decoded-frame-start"),markTime("hidden-decoded-frame-end"))),
        "First visible render submitted: "+ms(diagnosticFirstRender),
        "First scan decoded: "+ms(diagnosticFirstDecoded),
        "First artwork: "+ms(diagnosticFirstFrame),
        "Reveal path: "+(diagnosticMethod||"waiting"),
        "First artwork render CPU: "+ms(diagnosticRevealCPU),
        "Slowest startup render CPU: "+ms(diagnosticMaxRender),
        "Logo gone: "+ms(exactLogo),
        "Logo hold after artwork: "+ms(diff(diagnosticFirstFrame,exactLogo)),
        "All Luma scans finished: "+ms(diagnosticAllDone)
      ];
    }
    function refreshDiagnostics(){
      if(!diagnosticPanel||state.disposed)return;
      const now=performance.now();
      const covered=document.documentElement.classList.contains("site-loading");
      diagnosticPanel.hidden=!isHomeVisible()||covered;
      if(diagnosticFirstFrame!==null&&!covered&&diagnosticOpened===null)diagnosticOpened=now;
      const seconds=ms=>(ms/1000).toFixed(2)+"s";
      const rows=captures.map((item,i)=>{
        const result=captureTimings.find(t=>t.id===item.id);
        const started=diagnosticStarts.get(item.id);
        return (item.id===lampId?"Lamp-post":"Scan "+(i+1)).padEnd(10)+" "+(result?(result.ok?seconds(result.ms):"failed ("+seconds(result.ms)+")"):(started!==undefined?"loading "+seconds(now-started):"queued"));
      });
      diagnosticPanel.querySelector("pre").textContent=[
        "Mode: "+(lampLast?"lamp-post last":"normal order"),
        "First artwork: "+(diagnosticFirstFrame===null?"waiting":seconds(diagnosticFirstFrame)),
        "Logo gone: "+(diagnosticOpened===null?"waiting":seconds(diagnosticOpened)),
        "All Luma scans: "+(diagnosticAllDone===null?"loading":seconds(diagnosticAllDone)),
        "",...profileLines(),"",...rows
      ].join("\n");
      if(diagnosticAllDone!==null&&diagnosticOpened!==null){
        clearInterval(diagnosticTimer);
        diagnosticTimer=0;
      }
    }
    function startDiagnostics(){
      if(!debugStartup)return;
      diagnosticPanel=document.createElement("aside");
      diagnosticPanel.hidden=true;
      diagnosticPanel.setAttribute("aria-label","Scan loading diagnostics");
      diagnosticPanel.style.cssText="position:fixed;left:12px;bottom:12px;z-index:10000;max-width:calc(100vw - 24px);max-height:85dvh;overflow:auto;padding:12px;background:#171717;color:#fff;font:11px/1.35 monospace;border:1px solid #666;border-radius:6px";
      const pre=document.createElement("pre");pre.style.cssText="margin:0 0 8px;white-space:pre-wrap;font:inherit";
      const link=document.createElement("a");
      const url=new URL(location.href);
      if(lampLast)url.searchParams.delete("lamp");else url.searchParams.set("lamp","last");
      link.href=url.href;link.textContent=lampLast?"Test normal order":"Test lamp-post last";
      link.style.cssText="color:inherit;text-decoration:underline";
      const copy=document.createElement("button");
      copy.type="button";copy.textContent="Copy timings";
      copy.style.cssText="margin-left:12px;color:inherit;background:transparent;border:1px solid #888;padding:4px 6px;font:inherit;cursor:pointer";
      copy.addEventListener("click",async()=>{
        try{await navigator.clipboard.writeText(pre.textContent);copy.textContent="Copied";}catch(_){const selection=window.getSelection();const range=document.createRange();range.selectNodeContents(pre);selection.removeAllRanges();selection.addRange(range);}
      });
      diagnosticPanel.append(pre,link,copy);
      document.body.append(diagnosticPanel);
      diagnosticTimer=window.setInterval(refreshDiagnostics,200);
      refreshDiagnostics();
    }
    let revealed = false;
    let revealPending = false;
    let firstVisiblePixels = false;
    let queueScheduled = false, pumpingQueue = false;
    let firstFrameTimer = 0, openingWatchdog=0;
    let lastOpeningTick=performance.now();
    const openingQueueStarted = performance.now();
    function stopOpeningWatchdog(){
      clearTimeout(openingWatchdog);openingWatchdog=0;
    }
    function armOpeningWatchdog(){
      if(openingWatchdog||!appleMobile||revealed||state.disposed||state.suspended||document.hidden||gl.isContextLost())return;
      openingWatchdog=window.setTimeout(()=>{
        openingWatchdog=0;
        if(revealed||state.disposed||state.suspended||document.hidden||gl.isContextLost())return;
        const now=performance.now();
        // Recover a delayed initial RAF without waiting for Luma's full load.
        if(now-lastOpeningTick>=150){
          if(state.raf)cancelAnimationFrame(state.raf);
          state.raf=0;
          animate(now);
        }
        armOpeningWatchdog();
      },150);
    }
    state.cancelLoading = () => {
      clearTimeout(hostedTimer);clearTimeout(firstFrameTimer);
      stopOpeningWatchdog();
      clearInterval(diagnosticTimer);diagnosticPanel?.remove();
      hostedAbort?.abort();pendingHosted=null;
      disposePendingStartup();
      disposeOpeningProbe();
    };
    function revealScene() {
      if (revealed || state.disposed) return;
      revealed = true;
      try{localStorage.setItem(timingKey,JSON.stringify(rememberedTimes));}catch(_){}
      if(includeAlley&&!hostedAbort&&!pendingHosted&&!localMeshes.size){
        clearTimeout(hostedTimer);
        hostedTimer=setTimeout(loadHostedModels,500);
      }
      clearTimeout(state.loadingTimeout);
      clearTimeout(firstFrameTimer);
      stopOpeningWatchdog();
      disposeOpeningProbe();
      performance.mark?.("lifeafterlogic:first-capture-rendered");
      if(debugStartup){diagnosticFirstFrame=performance.now();diagnosticMethod=firstVisiblePixels?"progressive pixels":"decoded scan";refreshDiagnostics();}
      // A progressive first frame gets a short settle. Fully composed or slow
      // openings can reveal as soon as the renderer confirms real artwork.
      const readyCount = originalLoaded + localMeshes.size;
      const settleMs = readyCount >= 2 || performance.now() >= 2500 ? 0 : 120;
      window.dispatchEvent(new CustomEvent("lifeafterlogic:spatial-ready",{detail:{settleMs}}));
      // Widen the existing queue immediately when the first artwork is
      // ready; the loader's settling window does not gate downloads.
      requestQueue();
      if(new URLSearchParams(location.search).has("perf")){
        console.info("LifeAfterLogic first frame",performance.now().toFixed(0)+"ms",captureTimings.slice());
      }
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
    let previousTick = 0;
    let tickInterval = 1000 / 60;
    let pendingResolution = false;
    if(includeAlley)hostedTimer=setTimeout(loadHostedModels,8000);
    const targetInterval = 1000 / 60;
    let sampleStart = 0, renderedFrames = 0, blockedFrames = 0, cpuCost = 0, longTicks = 0, tickCount = 0;
    let stableWindows = 0, lastResize = 0, statsBusy = null;
    function resetStats(now = performance.now()) {
      sampleStart = now;
      renderedFrames = blockedFrames = cpuCost = longTicks = tickCount = 0;
    }
    function assessQuality(now, busy) {
      const elapsed = now - sampleStart;
      if (elapsed < (busy ? (directTouch ? 320 : 480) : 1100)) return;
      const attempts = renderedFrames + blockedFrames;
      if (attempts < 5) { resetStats(now); return; }
      const backlog = blockedFrames / attempts;
      const meanCpu = renderedFrames ? cpuCost / renderedFrames : 0;
      const expectedInterval = directTouch && !busy ? 1000 / 30 : targetInterval;
      const expected = 1000 / Math.max(expectedInterval, Math.min(33.4, tickInterval));
      const fps = renderedFrames * 1000 / elapsed;
      // During camera interaction, a blocked submission is often intentional
      // one-frame back-pressure, not evidence that resolution must be reduced.
      // Use actual frame rate / CPU cost to detect overload while busy.
      const slow = (!busy && backlog > .19) || meanCpu > 14 || (fps < expected * .78 && (busy || longTicks > tickCount * .15));
      const headroom = backlog < .035 && meanCpu < 9 && fps >= expected * .87 && longTicks < tickCount * .12;
      if (slow) {
        stableWindows = 0;
        // A larger reduction is preferable to resizing the canvas repeatedly.
        // Do not let the intentional one-frame gesture limit trigger a large
        // quality drop; reserve the stronger step for genuine overload.
        const severe = (!busy && backlog > .40) || meanCpu > 22 || fps < expected * .50;
        const next = Math.max(minQuality, quality - (severe ? .16 : .09));
        if (next < quality && now - lastResize > (directTouch && busy ? 380 : 500)) { quality = next; pendingResolution = true; lastResize = now; }
      } else {
        stableWindows = headroom ? stableWindows + 1 : 0;
        // Never raise resolution in the middle of a gesture; restore detail gradually.
        if (!busy && stableWindows >= 3 && quality < 1 && now - lastResize > 2600) {
          quality = Math.min(1, quality + .07);
          pendingResolution = true;
          lastResize = now;
          stableWindows = 0;
        }
      }
      resetStats(now);
    }
    resetStats();
    const gl = renderer.getContext();
    const gpuQueue = [];
    let useFences = renderer.capabilities.isWebGL2 && typeof gl.fenceSync === "function";
    // A real, non-blocking canvas sample lets iOS show progressively decoded
    // artwork even when Luma has not yet issued its full-load callback.
    // No preview assets, reduced-resolution buffers or synchronous readbacks.
    let openingProbe = null, openingProbeBuffer = null;
    let nextOpeningProbe = openingQueueStarted + (socialWebview ? 250 : 400);
    let probeTimeouts = 0;
    // Desktop can also display useful progressive data before a complete
    // capture callback. Use the existing bounded asynchronous probe.
    const canProbeOpening = renderer.capabilities.isWebGL2 &&
      typeof gl.getBufferSubData === "function" && typeof gl.fenceSync === "function";
    let probeEnabled = canProbeOpening;
    const probeSide = 12, probeLocations = [[.5,.5],[.24,.5],[.76,.5],[.5,.28],[.5,.72]];
    const alternateProbeLocations=[[.5,.5],[.25,.28],[.75,.28],[.25,.72],[.75,.72]];
    let probePhase=0;
    const probeTileBytes = probeSide*probeSide*4, probeBytes = probeTileBytes*probeLocations.length;
    function releaseProbeFence() {
      if(!openingProbe)return;
      const {fence}=openingProbe;
      openingProbe=null;
      try{gl.deleteSync(fence);}catch(_){}
    }
    function disposeOpeningProbe() {
      releaseProbeFence();
      if(openingProbeBuffer){
        try{gl.deleteBuffer(openingProbeBuffer);}catch(_){}
        openingProbeBuffer=null;
      }
    }
    function disableOpeningProbe(){
      probeEnabled=false;
      disposeOpeningProbe();
    }
    function pollOpeningProbe(now) {
      if(!openingProbe||revealed||state.disposed)return;
      const probe=openingProbe;
      try {
        const status=gl.clientWaitSync(probe.fence,0,0);
        if(status===gl.TIMEOUT_EXPIRED){
          if(now-probe.started>900){
            // Drop a slow readback and allow the GPU to catch up. Retry once
            // instead of permanently losing the progressive opening path.
            disposeOpeningProbe();
            if(++probeTimeouts>=2)probeEnabled=false;
            else nextOpeningProbe=now+800;
          }
          return;
        }
        if(status===gl.WAIT_FAILED){disableOpeningProbe();return;}
        const pixels=new Uint8Array(probeBytes);
        const previous=gl.getParameter(gl.PIXEL_PACK_BUFFER_BINDING);
        try{
          gl.bindBuffer(gl.PIXEL_PACK_BUFFER,probe.buffer);
          gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,pixels);
        }finally{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,previous);}
        let visiblePixels=0;
        const background=probe.background;
        for(let i=0;i<pixels.length;i+=4){
          if(Math.max(Math.abs(pixels[i]-background),Math.abs(pixels[i+1]-background),Math.abs(pixels[i+2]-background))>26)visiblePixels++;
        }
        releaseProbeFence();
        probeTimeouts=0;
        // Ignore isolated noise; require a real patch of non-background colour.
        if(visiblePixels>=12){
          firstVisiblePixels=true;
          revealPending=true;
          needsRender=true;
          startupStage("First artwork visible");
        }
      }catch(_){disableOpeningProbe();}
    }
    function queueOpeningProbe(now) {
      if(!probeEnabled||revealed||revealPending||openingProbe||now<nextOpeningProbe)return;
      // Check earlier and more frequently only until the first useful frame.
      nextOpeningProbe=now+(socialWebview?250:400);
      let buffer=null,fence=null;
      try{
        // The renderer must be drawing to the actual canvas, not a temporary
        // render target belonging to the Gaussian SDK.
        if(gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)!==null)return;
        const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight;
        if(width<probeSide||height<probeSide)return;
        const previous=gl.getParameter(gl.PIXEL_PACK_BUFFER_BINDING);
        const allocate=!openingProbeBuffer;
        if(allocate)openingProbeBuffer=gl.createBuffer();
        buffer=openingProbeBuffer;
        if(!buffer){disableOpeningProbe();return;}
        try{
          gl.bindBuffer(gl.PIXEL_PACK_BUFFER,buffer);
          if(allocate)gl.bufferData(gl.PIXEL_PACK_BUFFER,probeBytes,gl.STREAM_READ);
          const locations=(probePhase++%2===0)?probeLocations:alternateProbeLocations;
          for(let i=0;i<locations.length;i++){
            const [u,v]=locations[i];
            const x=Math.max(0,Math.min(width-probeSide,Math.round(width*u)-probeSide/2));
            const y=Math.max(0,Math.min(height-probeSide,Math.round(height*v)-probeSide/2));
            gl.readPixels(x,y,probeSide,probeSide,gl.RGBA,gl.UNSIGNED_BYTE,i*probeTileBytes);
          }
        }finally{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,previous);}
        fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
        if(!fence){disableOpeningProbe();return;}
        openingProbe={buffer,fence,started:now,background:document.documentElement.dataset.theme==="dark"?3:255};
        gl.flush();
      }catch(_){
        if(fence&&!openingProbe){try{gl.deleteSync(fence);}catch(_){}}
        disableOpeningProbe();
      }
    }
    // Never block the main thread waiting for the GPU. Bound queued work
    // to keep camera input responsive and adapt resolution to measured load.
    function clearGpuQueue() {
      for (const fence of gpuQueue.splice(0)) { try { gl.deleteSync(fence); } catch (_) {} }
    }
    state.clearGpuQueue = clearGpuQueue;
    function gpuAvailable(requireEmpty = false, prioritizeCamera = false) {
      if (!useFences || (socialWebview&&!revealed)) return true;
      try {
        while (gpuQueue.length) {
          const result = gl.clientWaitSync(gpuQueue[0], 0, 0);
          if (result === gl.TIMEOUT_EXPIRED) break;
          if (result === gl.WAIT_FAILED) { useFences = false; clearGpuQueue(); return true; }
          gl.deleteSync(gpuQueue.shift());
        }
        // Keep only one frame in flight while the camera is moving. This applies
        // to touch and pointer controls, so new input is never queued behind a
        // second stale camera frame. Outside interaction, retain two slots for
        // throughput; touch devices also stay at one before the first reveal.
        const frameLimit = prioritizeCamera || (directTouch && !revealed) ? 1 : 2;
        return requireEmpty ? gpuQueue.length === 0 : gpuQueue.length < frameLimit;
      } catch (_) { useFences = false; clearGpuQueue(); return true; }
    }
    function submitFrame() {
      if (!useFences || (socialWebview&&!revealed)) return;
      try {
        const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (fence) gpuQueue.push(fence);
        else { useFences = false; clearGpuQueue(); }
      } catch (_) { useFences = false; clearGpuQueue(); }
    }
    controls.addEventListener("change", () => { lastCameraChange = performance.now(); needsRender = true; });

    function updateProgress() {
      // Prefer a composed opening rather than exposing the first isolated scan.
      // Keep the fallback bounded so a slow stream cannot trap the loader.
      const ready=originalLoaded+localMeshes.size;
      // Only reveal after at least one real capture has loaded. Never treat
      // "all failed" as ready: that would expose a blank canvas on iPhone.
      if(!revealed&&(ready>0||firstVisiblePixels))revealPending=true;
      if (completed === captures.length) {
        if(debugStartup){diagnosticAllDone=performance.now();refreshDiagnostics();}
        clearTimeout(state.loadingTimeout);
        if (failed) showError(failed + " public captures could not load.");
        if (ready===0) signal("spatial-stalled");
      }
    }

    // A newly opened document can remain hidden until its browser tab
    // is presented. Prepare at most two full-quality frames in that time:
    // one to warm the renderer, and one when real Gaussian data is ready.
    // This is not a background animation loop and never reveals the logo.
    let hiddenInitialWarmup=false,hiddenDecodedWarmup=false;
    function warmHiddenOpening(decoded=false){
      if(!document.hidden||document.prerendering||revealed||state.disposed||
        state.suspended||!isHomeVisible()||gl.isContextLost())return;
      if(decoded?hiddenDecodedWarmup:hiddenInitialWarmup)return;
      if(decoded)hiddenDecodedWarmup=true;
      else hiddenInitialWarmup=true;
      const label=decoded?"hidden-decoded-frame":"hidden-initial-frame";
      profileMark(label+"-start");
      try{
        camera.updateMatrixWorld();
        renderer.render(scene,camera);
        gl.flush();
        profileMark(label+"-end");
        // Request another frame on presentation: the browser may discard
        // the hidden drawing buffer, but shader programs stay warm.
        needsRender=true;
      }catch(error){
        console.warn("Hidden opening warmup unavailable",error);
      }
    }

    function finishCapture(error) {
      if (state.disposed) return;
      inFlight = Math.max(0, inFlight - 1);
      completed++;
      needsRender = true;
      if (error) failed++;else originalLoaded++;
      if(debugStartup&&!error&&diagnosticFirstDecoded===null)diagnosticFirstDecoded=performance.now();
      updateProgress();
      if(!error&&!revealed){
        startupStage("First scan decoded");
        // WKWebView can delay RAF during its initial presentation. A single
        // timer-backed frame prevents the logo waiting for that RAF indefinitely.
        if(!firstFrameTimer)firstFrameTimer=window.setTimeout(()=>{
          firstFrameTimer=0;
          if(!revealed&&!state.disposed&&!document.hidden&&revealPending){
            if(state.raf)cancelAnimationFrame(state.raf);
            state.raf=0;
            animate(performance.now());
          }
        },0);
      }
      // Keep the available request slots full. A microtask runs after the
      // SDK callback unwinds, without the nested timer clamping in iOS.
      // Never wait for the logo, another scan, or pointer input to settle.
      requestQueue();
      if(!error&&!revealed&&document.hidden&&!hiddenDecodedWarmup){
        // Run after the SDK callback and queue refill, not during decoding.
        queueMicrotask(()=>warmHiddenOpening(true));
      }
    }

    function addCapture(item, index) {
      const holder = new THREE.Group(),pose=poses[index];
      holder.position.set(pose.x,pose.y,pose.z);holder.rotation.set(pose.pitch,pose.yaw,pose.roll);holder.scale.setScalar(assignedScales.get(item.id));
      motionTracks[index].holder=holder;orbit.add(holder);lumaHolders.set(item.id,holder);applySolo();

      const early=primed.get(index);
      const requestedAt=early?.requestedAt??performance.now();
      diagnosticStarts?.set(item.id,requestedAt);
      const splat=early?.splat??makeSplat(item);
      primed.delete(index);
      state.splats.push(splat);
      if (item.showNearbyWall) {
        // Luma toggles skybox visibility when the background layer is enabled.
        // Exclude the panorama from every camera layer independently.
        splat.skybox.layers.disableAll();
        splat.setShaderHooks({vertexShaderHooks: {
          getSplatColor: `(vec4 color, vec3 position, uint layers) {
            if ((layers & 2u) == 0u) {
              float radius = length(position * vec3(1.0, 1.35, 1.0));
              color.a *= 1.0 - smoothstep(2.8, 4.0, radius);
            }
            return color;
          }`
        }});
      }
      setCaptureFilter(splat,item);
      let settled = false;
      const settle = error => {
        if (settled) return;
        settled = true;
        if(!state.disposed){
          const ms=Math.max(1,Math.round(performance.now()-requestedAt));
          captureTimings.push({id:item.id,ms,ok:!error});
          if(!error&&ms<120000){
            const previous=rememberedTimes[item.id];
            rememberedTimes[item.id]=Math.round(previous?previous*.5+ms*.5:ms);
            if(revealed)try{localStorage.setItem(timingKey,JSON.stringify(rememberedTimes));}catch(_){}
          }
          if(debugStartup)console.info("LifeAfterLogic capture",captureTimings[captureTimings.length-1]);
        }
        finishCapture(error);
      };
      splat.onLoad = () => {
        if(state.disposed)return;
        // Avoid losing a valid ready callback if a semantic setter throws.
        try{setCaptureFilter(splat,item);}catch(error){console.warn("Capture filter update",error);}
        settle(null);
      };
      splat.onError = error => {
        console.warn("Gaussian capture failed to load", item.id, error);
        settle(error || new Error("Capture failed"));
      };
      holder.add(splat);
      if(early?.result){
        if(early.result.error)splat.onError(early.result.error);
        else splat.onLoad();
      }
    }

    function canStartCaptureRequests() {
      // Allow the initial homepage to stream during transient browser
      // invisibility. Once artwork has appeared, normal background-tab
      // throttling resumes. Never start requests for a hidden internal route.
      return !state.disposed&&!state.suspended&&isHomeVisible()&&
        !document.prerendering&&(!document.hidden||!revealed)&&
        !(directTouch&&revealed&&interacting);
    }
    function requestQueue() {
      if(queueScheduled||!canStartCaptureRequests()||nextIndex>=captures.length)return;
      queueScheduled=true;
      queueMicrotask(()=>{
        queueScheduled=false;
        loadQueue();
      });
    }

    function loadQueue() {
      if(!canStartCaptureRequests()||pumpingQueue)return;
      pumpingQueue=true;
      try{
        // Keep startup streaming at the existing limits. Once revealed, defer
        // new touch-device capture initialisation during active gestures;
        // existing streams continue and controls.end immediately refills.
        while(canStartCaptureRequests()&&inFlight<downloadLimit()&&nextIndex<captures.length){
          const index=captureOrder[nextIndex++];
          inFlight++;
          try{
            addCapture(captures[index],index);
          }catch(error){
            console.warn("Could not initialise Gaussian capture",error);
            finishCapture(error);
          }
        }
      }finally{pumpingQueue=false;}
    }

    function animate(now = performance.now()) {
      state.raf = 0;
      if (state.disposed || state.suspended || document.hidden || gl.isContextLost()) return;
      state.raf = requestAnimationFrame(animate);
      if(!revealed){lastOpeningTick=now;pollOpeningProbe(now);}
      const tickGap = previousTick ? now - previousTick : 0;
      previousTick = now;
      if (tickGap > 0 && tickGap < 45) tickInterval += (tickGap - tickInterval) * .10;

      // Finish the damping motion before the independent scene orbit resumes.
      // The initial camera is already positioned and the loader intercepts input.
      // Avoid treating that invisible startup as a 60fps user gesture.
      const responsive = interacting || (revealed && now - lastCameraChange < 320);
      const moving = revealed && !reducedMotion.matches && !responsive && now - lastInteraction > 4200;
      const loadingScene = completed < captures.length;
      if(!revealed&&(originalLoaded+localMeshes.size>0||firstVisiblePixels))revealPending=true;
      const fragmentsMoving = revealed && !reducedMotion.matches && !responsive;
      // Luma can finish a camera-dependent sort asynchronously. Keep presenting
      // briefly after touch deltas instead of drawing only on input events.
      const touchSettling = directTouch && responsive && revealed && now-lastCameraChange<240;
      const continuous = (!directTouch && responsive) || touchSettling || fragmentsMoving || loadingScene;
      const hostedReady=!!pendingHosted&&(!revealed||(!interacting&&now-lastInteraction>200));
      const assessFrame = !loadingScene || responsive;
      if(statsBusy!==responsive){resetStats(now);statsBusy=responsive;stableWindows=0;}
      if (!continuous && !needsRender && !pendingResolution && !revealPending && !hostedReady) {
        resetStats(now);
        nextDue = 0;
        return;
      }

      // The old 60Hz gate could miss a display refresh on a slightly early RAF.
      // Quantise to display ticks: every tick on 60Hz, every second on 120Hz.
      // Do less work while the logo covers the Instagram/Facebook webview.
      // Full-quality frames and the existing interactive cadence resume on reveal.
      const desiredInterval = socialWebview&&!revealed ? 1000/20 : directTouch && !responsive ? 1000 / 30 : targetInterval;
      const interval = Math.max(1, Math.round(desiredInterval / Math.max(4, tickInterval))) * tickInterval;
      tickCount++;
      if (tickGap > Math.max(24, tickInterval * 1.65)) longTicks++;
      // Always use the latest camera pose, but cap presentation to a regular
      // display-aligned 60 Hz cadence. A fresh touch must not bypass that
      // budget on ProMotion and fill the GPU queue with obsolete frames.
      const freshGesture = directTouch && needsRender && responsive;
      if ((continuous || freshGesture) && now + Math.min(3, tickInterval * .23) < nextDue && !revealPending) return;
      const firstUsefulFrame = !revealed && revealPending;
      // Advance desktop OrbitControls damping before checking GPU availability.
      // If an older frame is still finishing, the camera continues moving toward
      // the latest pointer position and that newest pose is rendered next.
      if (controls.enableDamping) controls.update();
      const gpuReady = gpuAvailable(pendingResolution, responsive);
      // The first successful scan must never wait behind a fence for an
      // earlier, invisible frame. Allow exactly one priority submission.
      // Defer resize/hosted uploads until the normal queue is available.
      if (!gpuReady && !firstUsefulFrame) {
        if(!pendingResolution)blockedFrames++;
        if(assessFrame&&!pendingResolution&&(continuous||freshGesture))assessQuality(now,responsive);
        else if(!assessFrame||pendingResolution)resetStats(now);
        return;
      }
      const frameStart = performance.now();
      if(hostedReady && gpuReady)attachHosted();
      if (pendingResolution && gpuReady) {
        // Apply only once the GPU can accept work, not during an outstanding frame.
        applyResolution();
        pendingResolution = false;
      }
      const delta = lastRenderedAt ? Math.min((now - lastRenderedAt)/1000, .10) : 0;
      lastRenderedAt = now;
      // Anchor the next deadline to the actual presentation opportunity.
      const phaseError=nextDue?now-nextDue:Infinity;
      nextDue=(continuous||freshGesture)?(Math.abs(phaseError)<=tickInterval*.45?nextDue+interval:now+interval):0;
      const driftDelta = delta / 24;
      if (fragmentsMoving) moveFragments(driftDelta);
      if (moving) orbit.rotation.y += driftDelta * orbitSpeed;
      needsRender = false;
      // Camera damping was advanced before the GPU gate; render the latest pose.
      for(const {mesh,holder} of localMeshes.values()) if(holder.visible && typeof mesh.updateForCamera==="function")mesh.updateForCamera(camera,renderer,now);
      const profileFrameStart=debugStartup&&!revealed?performance.now():null;
      renderer.render(scene, camera);
      if(profileFrameStart!==null){
        const end=performance.now(),cost=end-profileFrameStart;
        if(diagnosticFirstRender===null)diagnosticFirstRender=end;
        diagnosticMaxRender=Math.max(diagnosticMaxRender,cost);
        if(revealPending)diagnosticRevealCPU=cost;
      }
      if(!revealed)queueOpeningProbe(now);
      submitFrame();
      renderedFrames++;
      cpuCost += performance.now() - frameStart;
      if (revealPending) {
        revealPending = false;
        revealScene();
      }
      if(assessFrame&&!hostedReady&&(continuous||freshGesture))assessQuality(now,responsive);
      else if(!assessFrame||hostedReady)resetStats(now);
    }

    controls.addEventListener("start", () => {
      interacting = true;
      needsRender = true;
      nextDue = 0;
      stableWindows = 0;
      lastInteraction = performance.now();
    });
    controls.addEventListener("end", () => {
      interacting = false;
      needsRender = true;
      lastInteraction = performance.now();
      requestQueue();
    });

    state.resize = () => {
      if (state.disposed || state.suspended) return;
      // Ignore redundant resize events; drain pending GPU work before resizing.
      const width = Math.max(1, canvasRoot.clientWidth || window.innerWidth);
      const height = Math.max(1, canvasRoot.clientHeight || window.innerHeight);
      const pixelBudget=touchDevice?720000:2200000;
      const ceiling=Math.min(window.devicePixelRatio||1,touchDevice?1.1:1.45,Math.sqrt(pixelBudget/(width*height)));
      const ratio=Math.max(isIPhone ? .78 : .35,Math.round(ceiling*quality*20)/20);
      if(width===viewWidth&&height===viewHeight&&Math.abs(ratio-appliedRatio)<.049)return;
      pendingResolution = true;
      if(camera.aspect!==width/height){camera.aspect=width/height;camera.updateProjectionMatrix();}
      needsRender = true;
      nextDue = 0;
    };
    state.visibility = () => {
      if(debugStartup&&!document.hidden&&markTime("first-visible")===null)profileMark("first-visible");
      if (document.hidden) {
        stopOpeningWatchdog();
        if (state.raf) cancelAnimationFrame(state.raf);
        state.raf = 0;
      } else if (!state.disposed && !state.suspended && !state.raf) {
        lastRenderedAt = 0;
        previousTick = 0;
        nextDue = 0;
        resetStats();
        stableWindows = 0;
        needsRender = true;
        animate();
        armOpeningWatchdog();
        requestQueue();
      }
    };
    // Keep the same canvas, captures and camera for the document's lifetime.
    // Internal routes are views of one site, not fresh homepage visits.
    // Stop frame submission and new scan requests when the scene is hidden;
    // already in-flight requests may finish so their data is not wasted.
    state.canRetain = () => revealed && !state.disposed && !gl.isContextLost();
    state.suspend = () => {
      if(state.suspended)return;
      state.suspended=true;
      if(state.raf)cancelAnimationFrame(state.raf);
      state.raf=0;
      controls.enabled=false;
      interacting=false;
      clearTimeout(hostedTimer);hostedTimer=0;
      clearTimeout(firstFrameTimer);firstFrameTimer=0;
      clearGpuQueue();
    };
    state.resume = () => {
      if(!state.suspended||state.disposed||gl.isContextLost())return false;
      state.suspended=false;
      controls.enabled=true;
      interacting=false;
      lastInteraction=performance.now();
      lastRenderedAt=previousTick=nextDue=0;
      resetStats();stableWindows=0;
      state.resize();
      needsRender=true;
      // Render before allocating or downloading anything else, preserving
      // the camera, composition, full-quality data and animation phase.
      animate(performance.now());
      requestQueue();
      if(includeAlley && !hostedAbort && !pendingHosted && !localMeshes.size){
        hostedTimer=window.setTimeout(loadHostedModels,250);
      }
      performance.mark?.("lifeafterlogic:scene-resumed");
      signal("spatial-ready");
      return true;
    };
    window.addEventListener("resize", state.resize, { passive: true });
    document.addEventListener("visibilitychange", state.visibility);
    renderer.domElement.addEventListener("webglcontextlost", event => {
      event.preventDefault();
      if (state.disposed) return;
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = 0;
      clearGpuQueue();
      stopOpeningWatchdog();
      if(state.suspended){disposeActive();return;}
      if (revealed) {
        showError("The graphics context was interrupted. Refresh the page to reload the spatial scenes.");
      } else {
        showError("The graphics context was interrupted before the first scene could appear.");
        signal("spatial-stalled");
      }
    }, false);

    state.loadingTimeout = window.setTimeout(() => {
      if (!state.disposed && !revealed) {
        showError("The first spatial capture is taking longer than expected.");
        signal("spatial-stalled");
      }
    }, 45000);

    performance.mark?.("lifeafterlogic:capture-queue-start");
    profileMark("queue-start");
    if(!document.hidden)profileMark("first-visible");
    startupStage("Downloading first Gaussian scan");
    startDiagnostics();
    updateProgress();
    loadQueue();
    if(document.hidden)warmHiddenOpening(false);
    else animate();
    armOpeningWatchdog();
  }

  async function syncViewer(event) {
    if (!isHomeVisible()) {
      ++generation;
      if(active?.canRetain?.())active.suspend();
      else disposeActive();
      return;
    }
    if(active?.suspended){
      if(active.resume())return;
      disposeActive();
    }
    if (active || loading) return;
    const token = ++generation;
    loading = true;
    errorBox.hidden = true;
    signal("spatial-loading");
    try {
      if (token !== generation || !isHomeVisible()) return;
      await startViewer(token);
    } catch (error) {
      disposePendingStartup();
      console.error("LifeAfterLogic spatial homepage failed to initialise", error);
      if (token === generation && isHomeVisible()) {
        disposeActive();
        signal("spatial-stalled");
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
