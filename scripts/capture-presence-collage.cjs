const {chromium}=require('playwright');
const fs=require('node:fs');
const names=['flock','critical-mass','unbound','nobody-lives-forever','soft-contact','chromatic-reef','pressure-field'];
(async()=>{const browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--disable-background-timer-throttling']});try{
 fs.mkdirSync('/tmp/presence-stills',{recursive:true});
 for(const name of names){
  const page=await browser.newPage({viewport:{width:1600,height:800},deviceScaleFactor:1});
  try{
   await page.goto('http://127.0.0.1:8765/thelab/'+name+'/',{waitUntil:'domcontentloaded',timeout:30000});
   await page.addStyleTag({content:'html,body{margin:0!important;width:100%!important;height:100%!important;overflow:hidden!important}body>header,body>footer{display:none!important}body>main{width:100%!important;height:100%!important;max-width:none!important;padding:0!important;margin:0!important}body>main>:not(#stage){position:absolute!important;left:-100000px!important;top:0!important;width:1px!important;height:1px!important;overflow:hidden!important}#stage{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;min-height:0!important;max-height:none!important;aspect-ratio:auto!important;border:0!important}#stage canvas{display:block!important;width:100%!important;height:100%!important}#stage button,#stage .screen-format,#stage .display-tools,#stage .overlay{display:none!important}'});
   const canvas=page.locator('#stage canvas').first();await canvas.waitFor({state:'visible',timeout:45000});
   await page.evaluate(()=>window.dispatchEvent(new Event('resize')));
   await page.waitForTimeout(name==='unbound'?14000:8500);
   await page.mouse.move(430,330);await page.mouse.move(1100,510,{steps:18});await page.waitForTimeout(2200);
   await canvas.screenshot({path:'/tmp/presence-stills/'+name+'.png',timeout:25000});
   console.log('Captured',name);
  }catch(e){console.warn('Skipped',name,e.message)}finally{await page.close()}
 }
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
