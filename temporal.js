// Temporal Displacement · LifeAfterLogic
(() => {
  const field = document.getElementById('time-field');
  if (!field) return;
  const video = field.querySelector('video');
  const canvas = field.querySelector('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = innerHeight > innerWidth;
  const frames = 14; // 1.3 seconds of 10 fps footage, about 49 MiB at 720p
  let wanted = !reduced.matches;
  let renderer, raf = 0, updated = true, tried = false, last = 0;
  let clock=0, x=.5, y=.5, startX=.5, startY=.5, strength=0, grip=0;
  let pointer=null, hover=false, movedAt=-Infinity;
  function createRenderer() {
    const gl = canvas.getContext('webgl2', {antialias:false, depth:false, alpha:false, powerPreference:'low-power'});
    if (!gl) return;
    const program = gl.createProgram();
    function shader(type,source) {
      const stage = gl.createShader(type);
      gl.shaderSource(stage,source);
      gl.compileShader(stage);
      if (!gl.getShaderParameter(stage,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(stage));
      gl.attachShader(program,stage);
      gl.deleteShader(stage);
    }
    shader(gl.VERTEX_SHADER,`#version 300 es
      out vec2 uv;
      void main(){
        vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
        uv=vec2(v.x,1.-v.y);
        gl_Position=vec4(v*2.-1.,0.,1.);
      }`);
    shader(gl.FRAGMENT_SHADER,`#version 300 es
      precision highp float;
      uniform highp sampler2DArray film;
      uniform float time,head,depth,aspect;
      uniform vec2 crop;
      uniform vec3 hand, origin;
      in vec2 uv;
      out vec4 color;
      const float count=float(${frames});
      vec3 sampleTime(vec2 pos,float age){
        float slot=head-age*depth;
        vec3 a=texture(film,vec3(pos,mod(floor(slot),count))).rgb;
        vec3 b=texture(film,vec3(pos,mod(floor(slot)+1.,count))).rgb;
        return mix(a,b,smoothstep(.18,.82,fract(slot)));
      }
      void main(){
        vec2 pos=(uv-.5)*crop+.5;
        // A travelling slit samples successively older exposures. Let
        // straight lines settle between sweeps, then pull them into threads.
        vec2 unit=vec2(aspect,1.)/min(aspect,1.);
        float row=uv.y;
        float scan=.5+.35*sin(.52*time-.76);
        float phase=.5+.5*sin(.83*time-.55);
        float lag=.32+.14*sin(5.5*uv.x+.55*sin(4.*row)-.53*time);
        float fibre=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.005837))));
        float thread=fract(43.31*fract(floor(gl_FragCoord.y)*.61803));
        float sweep=(uv.x-scan)*unit.x;
        float breadth=.045+.27*phase;
        float t=sweep/breadth;
        float gate=smoothstep(-.06,.0,t)*(1.-smoothstep(.76,1.04,t));
        float cut=gate*(.75+.25*sin(7.*row+time));

        // A gripped pixel maps exactly back to the initial contact point.
        // Cross-sections further from the drag retain their own exposure.
        vec2 drag=(hand.xy-origin.xy)*origin.z;
        vec2 delta=(uv-hand.xy)*unit;
        vec2 axis=drag*unit;
        float along=clamp(-dot(delta,axis)/max(.0001,dot(axis,axis)),0.,1.);
        vec2 distanceToStroke=delta+along*axis;
        float radius=length(distanceToStroke*vec2(.63,1.45));
        float pull=hand.z*(1.-smoothstep(.008,.245,radius));
        cut*=1.-pull;
        pos.x-=sweep*crop.x/unit.x*cut*(.91+.07*thread);
        lag=mix(lag,.12+.79*clamp(t,0.,1.),cut);
        float tension=pull*(1.-along);
        // Keep the contact point solid and comb the outer edge into fine lines.
        float edge=4.*tension*(1.-tension);
        pos-=drag*crop*(tension+.034*edge*(thread-.5));
        float bend=.5+.48*tanh(12.*(delta.x+.13*delta.y));
        lag=mix(lag,mix(bend,.06+.9*along,origin.z),pull);
        // A few offset slices break the edge of the moving exposure.
        float stripe=fract(uv.y*8.+time*.095);
        float splice=(1.-smoothstep(.008,.022,abs(stripe-.5)))*cut;
        pos.x+=.032*splice;
        vec3 rgb=sampleTime(clamp(pos,0.,1.),clamp(lag+.2*splice,0.,1.));
        rgb+=.027*(fibre-.5);
        color=vec4(rgb,1.);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const loc = name => gl.getUniformLocation(program,name);
    const head=loc('head'), depth=loc('depth'), time=loc('time'), hand=loc('hand'), origin=loc('origin');
    const texture=gl.createTexture(), target=gl.TEXTURE_2D_ARRAY;
    gl.bindTexture(target,texture);
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texStorage3D(target,1,gl.RGBA8,video.videoWidth,video.videoHeight,frames);
    if (gl.getError()!==gl.NO_ERROR) throw Error('Frame storage unavailable');
    let cursor=-1, available=0;
    function resize(){
      const w=field.clientWidth,h=field.clientHeight;
      const ratio=Math.min(devicePixelRatio,2,Math.sqrt(2100000/(w*h)));
      canvas.width=Math.round(w*ratio);
      canvas.height=Math.round(h*ratio);
      gl.viewport(0,0,canvas.width,canvas.height);
      const fit=(w/h)/(video.videoWidth/video.videoHeight);
      gl.uniform2f(loc('crop'),Math.min(1,fit),Math.min(1,1/fit));
      gl.uniform1f(loc('aspect'),w/h);
    }
    resize();
    return {resize,draw(){
      if(updated || !available){
        cursor=(cursor+1)%frames;
        gl.texSubImage3D(target,0,0,0,cursor,video.videoWidth,video.videoHeight,1,gl.RGBA,gl.UNSIGNED_BYTE,video);
        if(!available && gl.getError()!==gl.NO_ERROR)throw Error('Video upload unavailable');
        updated=false;
        available=Math.min(frames,available+1);
        gl.uniform1f(head,cursor);
        gl.uniform1f(depth,available-1);
      }
      gl.uniform1f(time,clock);
      gl.uniform3f(hand,x,y,strength);
      gl.uniform3f(origin,startX,startY,grip);
      gl.drawArrays(gl.TRIANGLES,0,3);
      field.classList.add('rendered');
    }};
  }
  function fallback(){
    field.classList.remove('rendered');
    renderer=null;
    tried=true;
    cancelAnimationFrame(raf);
    raf=0;
  }
  function schedule(){
    if(!raf && !document.hidden && (!tried || renderer)) raf=requestAnimationFrame(paint);
  }
  let sample=-1;
  function paint(now){
    raf=0;
    if(video.readyState<2 || document.hidden)return;
    const dt=Math.max(0,Math.min(.08,(now-last)/1000));
    const held=pointer!==null;
    const active=held || (hover && now-movedAt<160);
    if(!held && !active && strength===0 && dt<.029){schedule();return}
    last=now;
    if(!video.paused)clock+=dt;
    if(!video.requestVideoFrameCallback){
      const tick=Math.floor(video.currentTime*10);
      if(tick!==sample){updated=true;sample=tick}
    }
    if(active)strength=1;
    else strength=Math.max(0,strength-dt*5);
    if(!held)grip=Math.max(0,grip-dt*6);
    try{
      if(!tried){tried=true;renderer=createRenderer()}
      renderer?.draw();
    }catch(e){console.warn('Using the original film',e);fallback()}
    if(renderer && (!video.paused || (!held && strength>0))) schedule();
  }
  function decoded(){
    updated=true;
    schedule();
    video.requestVideoFrameCallback(decoded);
  }
  if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(decoded);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
  canvas.addEventListener('webglcontextrestored',()=>{tried=false;updated=true;schedule()});
  addEventListener('resize',()=>{renderer?.resize();schedule()});
  function track(event){
    x=Math.max(0,Math.min(1,event.clientX/field.clientWidth));
    y=Math.max(0,Math.min(1,event.clientY/field.clientHeight));
    movedAt=performance.now();
    schedule();
  }
  field.addEventListener('pointerdown',event=>{
    if(!event.isPrimary || event.button!==0)return;
    if(video.paused){wanted=true;play()}
    field.setPointerCapture(event.pointerId);
    pointer=event.pointerId;
    track(event);
    startX=x;startY=y;
    grip=0;hover=false;
  });
  field.addEventListener('pointermove',event=>{
    if(!event.isPrimary || video.paused)return;
    if(event.pointerId===pointer){
      track(event);
      grip=Math.min(1,Math.hypot((x-startX)*field.clientWidth,(y-startY)*field.clientHeight)/16);
    }else if(event.pointerType==='mouse' && !event.buttons){
      hover=true;grip=0;track(event);
    }
  });
  function release(){pointer=null;hover=false;schedule()}
  field.addEventListener('lostpointercapture',release);
  field.addEventListener('pointerleave',()=>{hover=false});
  addEventListener('blur',release);
  function togglePlayback(){
    wanted=video.paused;
    release();play();
  }
  document.addEventListener('keydown',e=>{
    if(e.target!==field && !(e.target===document.body && e.key===' '))return;
    if(!e.repeat && (e.key===' ' || e.key==='Enter')){e.preventDefault();togglePlayback()}
  });
  field.addEventListener('click',e=>{if(e.detail===0)togglePlayback()});
  function sync(){
    field.setAttribute('aria-pressed',String(!video.paused));
  }
  function play(){
    if(wanted && !document.hidden)video.play().catch(sync);
    else video.pause();
  }
  video.addEventListener('playing',()=>{sync();schedule()});
  video.addEventListener('loadeddata',schedule);
  video.addEventListener('pause',sync);
  video.addEventListener('error',fallback);
  document.addEventListener('visibilitychange',play);
  reduced.addEventListener('change',()=>{wanted=!reduced.matches;play()});
  sync();
  video.muted=true;
  video.defaultPlaybackRate=.8;
  video.src='https://lifeafterlogic.com/media/experiments/phone/'+(portrait?'highstreet-mobile.mp4':'mismemories-hero.mp4');
  play();
})();
