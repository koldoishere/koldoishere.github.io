const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs/promises');
const path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const server=http.createServer(async(req,res)=>{
 const files={'/':'index.html','/styles.css':'styles.css','/app.mjs':'app.mjs','/model.mjs':'model.mjs'};
 const f=files[req.url]; if(!f){res.writeHead(404);res.end();return;}
 res.setHeader('Content-Type',f.endsWith('.mjs')?'text/javascript':f.endsWith('.css')?'text/css':'text/html');
 res.end(await fs.readFile(path.join(__dirname,f)));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.locator('#metrics article').first().waitFor();
 assert.equal(await page.locator('#metrics article').count(),4);assert.match(await page.locator('.snapshot-caption').textContent(),/24-HOUR/);assert.match(await page.locator('.legend-note').textContent(),/3,000 req/);
 assert.equal(await page.locator('#event-list tr').count(),6);
 await page.getByRole('button',{name:'6h'}).click();
 assert.equal(await page.locator('#scrub').getAttribute('max'),'5');
 await page.locator('#scrub').fill('0');
 assert.equal(await page.locator('#scrub-value').textContent(),'18:00 UTC');
 await page.locator('#toggle-latency').click();
 assert.equal(await page.locator('#toggle-latency').getAttribute('aria-pressed'),'false');
 await page.locator('#simulate').click();
 assert.equal(await page.locator('#event-list tr').count(),7);
 assert.match(await page.locator('#notice').textContent(),/Simulated gateway incident/);
 assert.equal(await page.locator('.service-percent').first().textContent(),'68.4%');
 await page.locator('#severity').selectOption('critical');
 assert.equal(await page.locator('#event-list tr').count(),1);
 await page.getByRole('button',{name:'Inspect Gateway degradation simulated'}).click();
 assert.equal(await page.locator('#detail').evaluate(e=>e.open),true);assert.equal(await page.getByRole('dialog',{name:'Gateway degradation simulated'}).count(),1);
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('#detail').evaluate(e=>e.open),false);
 await page.locator('#search').fill('absent');
 assert.match(await page.locator('#event-list').textContent(),/No matching events/);
 await page.locator('#reset').click();
 assert.equal(await page.locator('#event-list tr').count(),6);
 assert.equal(await page.locator('#scrub').getAttribute('max'),'23');
 assert.equal(await page.locator('.service-percent').first().textContent(),'99.9%');
 assert.equal(await page.locator('#toggle-latency').getAttribute('aria-pressed'),'true');
 await page.screenshot({path:process.env.PREVIEW_DIR?path.join(process.env.PREVIEW_DIR,'signal-atlas-desktop.png'):'/tmp/signal-atlas-desktop.png',fullPage:true});
 for(const width of [390,768,1024]){
 await page.setViewportSize({width,height:844});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'overflow at '+width);
 }
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:process.env.PREVIEW_DIR?path.join(process.env.PREVIEW_DIR,'signal-atlas-mobile.png'):'/tmp/signal-atlas-mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('PASS: interaction/layout assertions; desktop + mobile screenshots captured');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e);process.exitCode=1});
