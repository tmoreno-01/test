// Temporal Displacement · LifeAfterLogic
(() => {
  const field = document.getElementById('time-field');
  if (!field) return;
  const video = field.querySelector('video');
  const canvas = field.querySelector('canvas');
  const toggle = document.getElementById('time-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = innerHeight > innerWidth;
  const frames = 14; // 1.3 seconds of 10 fps footage, about 49 MiB at 720p
  let wanted = !reduced.matches;
  let renderer, raf = 0, updated = true, tried = false, last = 0;
  let clock = 0, x = .5, y = .5, targetX = .5, targetY = .5, strength = 0, touched = -5000, held = false;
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
      uniform vec3 hand;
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
        // Along a crossing, adjacent slits of film run progressively behind.
        // Unmoving pixels retain their original coordinates.
        float row=uv.y;
        float sweep=uv.x+0.09*sin(row*5.2+time*.48);
        float drift=sin(6.28318*(sweep*.78-time*.056));
        float fold=sin(6.28318*(sweep*2.65+row*.22+time*.078));
        float envelope=.5+.5*sin(time*.64-.8);
        float lag=.48+(.15+.19*envelope)*drift+.125*fold;
        float seam=fract(row*4.0+time*.052);
        lag+=.095*(smoothstep(.23,.25,seam)-smoothstep(.28,.29,seam));
        vec2 delta=(uv-hand.xy)*vec2(aspect,1.)/min(aspect,1.);
        float d=length(delta*vec2(.84,1.14));
        float influence=hand.z*(1.-smoothstep(.025,.39,d));
        float lens=.5+.49*tanh(8.*(delta.x+.18*delta.y+.075*sin(row*7.+time*.74)));
        lag=mix(lag,lens,influence);
        vec3 rgb=sampleTime(pos,clamp(lag,0.,1.));
        color=vec4(rgb,1.);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const loc = name => gl.getUniformLocation(program,name);
    const head=loc('head'), depth=loc('depth'), time=loc('time'), hand=loc('hand');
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
    if(dt<.029){schedule();return}
    last=now;
    if(!video.paused)clock+=dt;
    if(!video.requestVideoFrameCallback){
      const tick=Math.floor(video.currentTime*10);
      if(tick!==sample){updated=true;sample=tick}
    }
    const active=held || now-touched<350;
    strength+=((active?1:0)-strength)*(1-Math.exp(-dt*(active?13:3)));
    const ease=1-Math.exp(-dt*12);
    x+=(targetX-x)*ease;y+=(targetY-y)*ease;
    try{
      if(!tried){tried=true;renderer=createRenderer()}
      renderer?.draw();
    }catch(e){console.warn('Using the original film',e);fallback()}
    if(renderer && !video.paused) schedule();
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
  function move(event){
    if(video.paused || !event.isPrimary)return;
    targetX=event.clientX/field.clientWidth;
    targetY=event.clientY/field.clientHeight;
    if(strength<.02){x=targetX;y=targetY}
    touched=performance.now();
  }
  field.addEventListener('pointerdown',event=>{
    if(event.isPrimary){held=true;field.setPointerCapture(event.pointerId);move(event)}
  });
  field.addEventListener('pointermove',move);
  field.addEventListener('lostpointercapture',()=>{held=false});
  function sync(){
    toggle.classList.toggle('playing',!video.paused);
    toggle.setAttribute('aria-label',video.paused?'Play artwork':'Pause artwork');
  }
  function play(){
    if(wanted && !document.hidden)video.play().catch(sync);
    else video.pause();
  }
  video.addEventListener('playing',()=>{sync();schedule()});
  video.addEventListener('loadeddata',schedule);
  video.addEventListener('pause',sync);
  video.addEventListener('error',()=>{fallback();toggle.hidden=true});
  toggle.addEventListener('click',()=>{wanted=video.paused;play()});
  document.addEventListener('visibilitychange',play);
  reduced.addEventListener('change',()=>{wanted=!reduced.matches;play()});
  toggle.hidden=false;
  video.muted=true;
  video.defaultPlaybackRate=.8;
  video.src='https://lifeafterlogic.com/media/experiments/phone/'+(portrait?'highstreet-mobile.mp4':'mismemories-hero.mp4');
  play();
})();
