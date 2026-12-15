const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true});try{for(const width of [390,430,768,1440]){
const page=await browser.newPage({viewport:{width,height:900}});
await page.route('**/test/**',async route=>{let u=new URL(route.request().url());if(u.hostname==='127.0.0.1'&&!u.pathname.startsWith('/test/site/')){u.pathname=u.pathname.replace('/test/','/test/site/');return route.continue({url:u.href})}return route.continue()});
await page.goto('http://127.0.0.1:8765/test/site/experiments/aiming-to-be-present/',{waitUntil:'domcontentloaded'});
await page.locator('.presence-media-grid').scrollIntoViewIfNeeded();await page.waitForTimeout(500);
const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+2,images:[...document.querySelectorAll('.presence-media-grid img')].map(i=>i.getBoundingClientRect().width),links:document.querySelectorAll('.presence-index').length}));
if(result.overflow||result.links||result.images.length!==4||result.images.some(x=>x<=0))throw Error(width+' '+JSON.stringify(result));
console.log(width,result);await page.close();
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
