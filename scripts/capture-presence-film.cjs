const {chromium}=require('playwright');
const fs=require('node:fs');
const crypto=require('node:crypto');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try {
 const page=await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await page.goto('http://127.0.0.1:8765/nobody-lives-forever/versions/v3-18/index.html',{waitUntil:'load'});
 await page.addStyleTag({content:'html,body{margin:0!important;width:100%!important;height:100%!important;overflow:hidden!important}body>header,body>footer{display:none!important}body>main{width:100%!important;height:100%!important;max-width:none!important;padding:0!important;margin:0!important}body>main>:not(#stage){position:absolute!important;left:-100000px!important;top:0!important;width:1px!important;height:1px!important;overflow:hidden!important}#stage{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;min-height:0!important;max-height:none!important;aspect-ratio:auto!important;border:0!important}#stage>:not(#art){display:none!important}#art{display:block!important;width:100%!important;height:100%!important}'});
 await page.evaluate(()=>window.dispatchEvent(new Event('resize')));
 await page.waitForFunction(()=>{const c=document.querySelector('#art');return c&&c.width>=160&&c.height>=90&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4!==3&&v>70)},{},{timeout:20000});
 await page.mouse.move(1919,1079);
 await page.waitForTimeout(2200);
 const initial=await page.locator('#art').evaluate(c=>c.toDataURL());
 await page.evaluate(()=>{
   const art=document.querySelector('#art'), output=document.createElement('canvas');
   output.width=1920;output.height=1080;
   const ctx=output.getContext('2d',{alpha:false});ctx.imageSmoothingEnabled=false;
   const stream=output.captureStream(30);
   const mime=MediaRecorder.isTypeSupported('video/webm;codecs=vp9')?'video/webm;codecs=vp9':'video/webm;codecs=vp8';
   const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:18000000});
   const chunks=[];let raf=0;let running=true;
   function draw(){ctx.drawImage(art,0,0,1920,1080);if(running)raf=requestAnimationFrame(draw)}
   draw();
   window.finishFilm=()=>new Promise((resolve,reject)=>{
     rec.onerror=e=>reject(e.error||new Error('MediaRecorder failed'));
     rec.onstop=async()=>{running=false;cancelAnimationFrame(raf);stream.getTracks().forEach(t=>t.stop());const blob=new Blob(chunks,{type:mime});const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(blob)};
     rec.stop();
   });
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   rec.start(500);
 });
 const start=Date.now();let mid=null;
 // Pointer input goes through the artwork's own gesture handlers, not a recreated animation.
 while(Date.now()-start<19000){
   const t=(Date.now()-start)/1000;
   if(t<1.5||t>17.5)await page.mouse.move(1919,1079);
   else {
     const x=960+720*Math.sin(t*.76)+85*Math.sin(t*2.1);
     const y=540+345*Math.sin(t*1.23+.4);
     await page.mouse.move(Math.max(30,Math.min(1890,x)),Math.max(30,Math.min(1050,y)));
   }
   if(t>8&&!mid)mid=await page.locator('#art').evaluate(c=>c.toDataURL());
   await page.waitForTimeout(24);
 }
 const end=await page.locator('#art').evaluate(c=>c.toDataURL());
 const payload=await page.evaluate(()=>window.finishFilm());
 fs.writeFileSync('/tmp/nlf-capture.webm',Buffer.from(payload,'base64'));
 const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
 if(!mid||new Set([initial,mid,end].map(hash)).size!==3)throw Error('Artwork did not produce distinct frames');
 if(errors.length)throw Error('Artwork script errors: '+errors.join('; '));
 console.log('Recorded original artwork with pointer input; distinct frames verified.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
