// Computational Graffiti / LifeAfterLogic
// Each pass is a sequence of pressure curves, sampled at roughly equal distances.
(() => {
  const canvas = document.getElementById('ink');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const param = new URLSearchParams(location.search).get('ink');
  const fresh = () => Math.random() * 4294967296 >>> 0;
  let seed = param ? Number(param) >>> 0 : fresh();
  let random, width, height, scale, angle, bg, fg, red, jobs, frame, last, elapsed, dragging;
  const rand = (a,b) => a + (b-a)*random();
  const dot = (x,y,r) => {
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  };
  function transform() {
    const d = canvas.width/width;
    ctx.setTransform(d,0,0,d,0,0);
    ctx.translate(width*.5, height*(width<740?.548:.524));
    ctx.rotate(angle);
    ctx.scale(scale,scale);
    ctx.translate(-750,-400);
  }
  function scatter(x,y,r,n,c) {
    ctx.fillStyle=c;
    for(let i=0;i<n;i++){
      const a=rand(0,6.283), d=r*random()**2;
      const size=.32+random()**12*4.4;
      ctx.globalAlpha=rand(.18,.95);
      ctx.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d*.78,size,size);
    }
    ctx.globalAlpha=1;
  }
  function drip(x,y,h,c,w){
    ctx.save();ctx.translate(x,y);ctx.rotate(-angle);
    ctx.fillStyle=c;
    ctx.beginPath();ctx.moveTo(-w*3,0);
    ctx.bezierCurveTo(-w*.5,6,-w,h*.6,-w*.38,h);
    ctx.lineTo(w*.5,h);ctx.quadraticCurveTo(w,h*.15,w*2,0);ctx.fill();
    dot(0,h,w*1.2);ctx.restore();
  }
  function screen(x,y,rx,ry,c){
    ctx.save();ctx.translate(x,y);ctx.rotate(-.31);ctx.fillStyle=c;
    for(let i=-rx;i<rx;i+=8) for(let j=-ry;j<ry;j+=8){
      const v=1-(i/rx)**2-(j/ry)**2+.13*Math.sin(j/18+i/38);
      if(v>.05)dot(i,j,3.9*v);
    }
    ctx.restore();
  }
  function type(x,y,sz,a,word,c){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.transform(.72,0,-.21,1,0,0);
    ctx.font='1000 '+sz+'px Helvetica, Arial, sans-serif';
    ctx.fillStyle=c;
    for(let j=-sz;j<0;){
      const h=rand(1,sz*.18);
      ctx.save();ctx.beginPath();ctx.rect(-sz,j,sz*10,h);ctx.clip();
      if(random()>.23)ctx.fillText(word,rand(-.1,.1)*sz,0);
      ctx.restore();j+=h+rand(.2,2);
    }
    ctx.restore();
  }
  // Each cubic ends with a nib width. A slightly ragged edge and paint
  // starvation along the length leave individual bristles in the print.
  function stroke(c, curve, cut=0, grain=1, speed=1) {
    const samples=[];
    let [x,y,w]=curve, length=0;
    for(let k=3;k<curve.length;k+=7){
      const [a,b,d,e,f,g,h]=curve.slice(k,k+7);
      const n=Math.ceil((Math.hypot(x-a,y-b)+Math.hypot(a-d,b-e)+Math.hypot(d-f,e-g))/3);
      for(let j=k===3?0:1;j<=n;j++){
        const t=j/n,u=1-t;
        const X=u*u*u*x+3*u*u*t*a+3*u*t*t*d+t*t*t*f;
        const Y=u*u*u*y+3*u*u*t*b+3*u*t*t*e+t*t*t*g;
        if(samples.length)length+=Math.hypot(X-samples.at(-1).x,Y-samples.at(-1).y);
        samples.push({x:X,y:Y,w:(w+(h-w)*t)*.5,l:length});
      }
      x=f;y=g;w=h;
    }
    for(let i=0;i<samples.length;i++){
      const p=samples[i],a=samples[i-1]||p,b=samples[i+1]||p;
      const t=Math.atan2(b.y-a.y,b.x-a.x);
      p.u=-Math.sin(t);p.v=Math.cos(t);
      p.w*=1+.045*grain*Math.sin(p.l/13)+rand(-.046,.046)*grain;
    }
    const hairs=Array.from({length:Math.round(18*grain)},()=>[rand(-1.15,1.15),rand(.4,1.8),rand(0,20)]);
    function strip(a,b,margin,color){
      ctx.fillStyle=color;ctx.beginPath();
      for(let i=a;i<=b;i++){
        const p=samples[i];ctx.lineTo(p.x+p.u*(p.w+margin),p.y+p.v*(p.w+margin));
      }
      for(let i=b;i>=a;i--){
        const p=samples[i];ctx.lineTo(p.x-p.u*(p.w+margin),p.y-p.v*(p.w+margin));
      }
      ctx.fill();
    }
    function paint(a,b) {
      if(cut)strip(a,b,cut,bg);
      strip(a,b,0,c);
      if(!grain)return;
      for(const [offset,size,phase] of hairs){
        ctx.strokeStyle=Math.abs(offset)>1?c:bg;
        ctx.lineWidth=size;
        ctx.globalAlpha=Math.abs(offset)>1?.82:.46;
        ctx.beginPath();
        for(let i=a;i<=b;i++){
          const p=samples[i],z=p.w*(offset+.016*Math.sin(p.l/32+phase));
          const X=p.x+p.u*z,Y=p.y+p.v*z;
          if(Math.sin(p.l/47+phase)+.35*Math.sin(p.l/4)<-.1)ctx.moveTo(X,Y);
          else ctx.lineTo(X,Y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha=1;
      for(let i=a;i<b;i+=3){
        const p=samples[i],z=p.w*(random()<.5?1:-1);
        scatter(p.x+p.u*z,p.y+p.v*z,rand(4,35)*grain,5,c);
      }
    }
    let index=0;
    jobs.push({duration:Math.max(90,length*.56)*speed, draw(t){
      const end=Math.floor((samples.length-1)*t);
      if(end>index)paint(index,end);
      index=end;
    }});
  }
  function stamp(fn,ms=100){jobs.push({duration:ms,draw(t){if(t===1)fn()}})}
  function compose(){
    const r=rand, A=r(-95,90),B=r(-65,85),C=r(-80,70);
    const weight=r(.74,1.34), main=random()<.77?fg:red, flash=main===fg?red:fg;
    const heavy = (c,pts,cut=9) => {
      const dx=r(-39,39),dy=r(-34,34);
      stroke(c,pts.map((n,i)=>i<3?(i===2?n*weight:n+(i?dy:dx)):
        (i-3)%7===6?n*weight:n+((i-3)%7%2?dy:dx)+r(-24,24)),cut,1.15);
    };
    screen(420+A,410,370,196,flash);
    screen(1070+B,390,305,180,fg);
    for(let i=0;i<7;i++)scatter(r(190,1300),r(230,570),r(140,330),1250,i%2?flash:fg);
    type(165+A,493,230,-.19,'LIFE',flash);
    type(856+B,559,172,-.2,'LOGIC',fg);
    for(let i=0;i<7;i++){
      const y=r(230,690);
      stroke(i%3?fg:flash,[r(-170,170),y,1,r(230,590),y-240,r(720,980),y+70,r(1330,1650),y-r(70,300),r(.3,4)],0,0,.42);
    }
    // Wide, fast backswings and a reverse loop.
    heavy(flash,[-100,540,1,320,330,1030,103,1370,180+C,66,1460,212,690,493,362+A,719,1],0);
    heavy(flash,[1250,595,2,900,485,605,711,147+A,570,47,-120,396,766,173,970,100,1],0);
    for(let i=0;i<3;i++){
      const x=r(90,1250),y=r(280,500);
      stroke(main,[x,y,1,x+145,y-205,x+420,y-170,x+112,y+66,r(6,23),x-190,y+310,x-35,y-20,x+239,y-165,1],0,.4);
    }
    // The L / A / L skeleton. Endpoints move between editions.
    if(random()<.57){
    heavy(main,[65,418,1,187,295,460,135+A,615+A,110,100,488,237,338+A,423,242,568+B,73,396,466,640,426,740,445,1]);
    heavy(main,[277,694,1,403,513,688+A,214,873+B,137,83,905,233,770+B,413,839+B,619,120,918,617,950,545,1048,466,2]);
    heavy(main,[778,352,2,882,302,1100,140+C,1264,107,89,1076,291,1017,421,942+C,532,80,1130,469,1290,403,1590,424+B,1]);
    }else{
      // Second hand: a square shoulder and a long hooked return.
      heavy(main,[32,611,1,235,467,675+A,45,425,154,94,359,191,104,632,195,595,121,398,508,571,448,717,473,2]);
      heavy(main,[318,683,2,519,609,764+B,34,851,150,84,938,271,569,618,784+A,595,81,901,557,1116,343,1356,187,1]);
      heavy(main,[871,431,1,1037,144,1554,55,1160+C,266,88,1054,328,998,444,904,516,106,1154,447,1468,420,1212,532,40,1058,599,931,706,862,742,1]);
    }
    heavy(main,[72,668,1,415,373,964,247+C,1444,318,58,1200,330,786,349,411,520,2],7);
    heavy(main,[421,795,2,626,537,1120,504,1326+C,558,46,1412,606,777,723,684,680,2],6);
    stamp(()=>{
      for(let i=0;i<22;i++){
        const x=r(195,1250),y=r(330,535);
        drip(x,y,r(17,188),i%4?main:flash,r(.6,2.9));
      }
      scatter(400+A,564,184,950,main);
      scatter(1114+B,299,209,1300,flash);
    });
    stamp(()=>{
      for(let n=0;n<5;n++){
        const x=r(115,1390),y=r(183,588),c=n%2?main:flash;
        scatter(x,y,86,1350,c);
        ctx.fillStyle=c;
        for(let i=0;i<53;i++){
          const a=rand(0,6.28),l=rand(0,142);
          dot(x+l*Math.cos(a),y+l*Math.sin(a),.55+random()**8*6);
        }
      }
    });
    const x=r(675,1010),y=r(267,424);
    heavy(flash,[x-540,y+279,1,x-128,y-69,x+390,y-99,x+240,y,38,x+116,y+67,x-185,y+64,x-160,y+154,19,x-143,y+225,x+283,y+30,x+663,y+85,1],5);
    stroke(fg,[104,685,1,439,462,1147,361,1452,245,4,1194,365,332,420,81,663,1],0,0);
    stamp(()=>{
      type(975+C,576,59,-.14,'AFTER',flash);
      screen(421+B,315,94,62,bg);
    });
    for(let i=0;i<3;i++){
      const x=r(180,1320), y=i===0?r(150,240):r(480,628),s=r(25,66);
      stroke(flash,[x-s,y+s,2,x,y,x,y,x+s,y-s,s*.24],2,.6);
      stroke(flash,[x-s*.58,y-s,1,x,y,x,y,x+s*.6,y+s,s*.22],2,.6);
    }
    // Thin marker loops, a handstyle underline, and the last spray.
    const k=r(250,1030);
    stroke(flash,[k-80,560,1,k+50,284,k+345,168,k+221,393,6,k+64,711,k-53,594,k+101,410,4,k+272,209,k+217,400,k+138,527,6,k+314,358,k+335,416,k+277,483,2,k+330,435,k+409,429,k+559,439,1],2,.18,1.6);
    stroke(main,[124,770,0,363,574,1298,528+A,1637,564,1],0,0,1.5);
    stamp(()=>scatter(k+222,435,140,1300,flash));
  }
  function animate(now){
    if(document.hidden)return;
    elapsed+=Math.max(0,Math.min(54,now-last));last=now;
    const job=jobs[0];
    if(job){
      const t=Math.min(1,elapsed/job.duration);
      job.draw(t);
      if(t===1){jobs.shift();elapsed=0}
    }else if(elapsed>5000){restart(fresh(),true);return}
    frame=requestAnimationFrame(animate);
  }
  function restart(value,over=false){
    cancelAnimationFrame(frame);
    seed=value;
    let state=value;
    random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
    const light=document.documentElement.dataset.theme==='light';
    [bg,fg,red]=light?['#fff','#10100f','#ff3916']:['#030303','#f3f1e8','#ff411a'];
    const portrait=height>width*1.15;
    angle=(portrait?-1.14:-.07)+rand(-.089,.089);
    const hue=random();
    if(hue<.18)red=light?'#1639ea':'#4161ff';
    else if(hue>.84)red=light?'#ee0062':'#fc297b';
    scale=portrait?Math.min(height/1590,width/730):Math.min(width/1380,height/855);
    transform();
    ctx.fillStyle=bg;
    ctx.globalAlpha=over?.86:1;
    ctx.fillRect(-3000,-3000,7500,7500);
    ctx.globalAlpha=1;
    jobs=[];compose();
    const count=motion.matches?jobs.length:over?7:16;
    for(let i=0;i<count;i++)jobs.shift().draw(1);
    elapsed=0;last=performance.now();
    if(jobs.length&&!document.hidden)frame=requestAnimationFrame(animate);
  }
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    const d=Math.min(devicePixelRatio,2.5,Math.sqrt(4200000/(width*height)));
    canvas.width=Math.round(width*d);canvas.height=Math.round(height*d);
    restart(seed);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    dragging={x:e.clientX,y:e.clientY,moved:false};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!dragging||!e.isPrimary)return;
    const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y;
    const dist=Math.hypot(dx,dy);if(dist<3)return;
    const d=canvas.width/width;
    ctx.save();ctx.setTransform(d,0,0,d,0,0);
    ctx.strokeStyle=red;ctx.lineCap='round';ctx.lineWidth=Math.min(26,2+dist*.65);
    ctx.beginPath();ctx.moveTo(dragging.x,dragging.y);ctx.lineTo(e.clientX,e.clientY);ctx.stroke();
    scatter(e.clientX,e.clientY,28,34,red);ctx.restore();
    dragging={x:e.clientX,y:e.clientY,moved:true};
  });
  canvas.addEventListener('pointerup',e=>{if(e.isPrimary){if(dragging&&!dragging.moved)restart(fresh());dragging=null}});
  canvas.addEventListener('pointercancel',()=>dragging=null);
  canvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();restart(fresh())}});
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(frame);
    if(!document.hidden&&!motion.matches){last=performance.now();frame=requestAnimationFrame(animate)}
  });
  addEventListener('lifeafterlogic:theme-change',()=>restart(seed));
  motion.addEventListener('change',()=>restart(seed));
  addEventListener('resize',resize);
  resize();
})();
