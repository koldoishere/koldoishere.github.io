const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const TYPES={'.mjs':'text/javascript','.html':'text/html','.css':'text/css'};
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
 res.setHeader('content-type',TYPES[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res)
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const url='http://127.0.0.1:'+server.address().port;
 const page=await browser.newPage({viewport:{width:1440,height:1080},acceptDownloads:true});
 const errors=[];page.on('pageerror',err=>errors.push(err.message));
 await page.goto(url);
 await page.locator('#metric-point').waitFor();
 await page.waitForFunction(()=>document.querySelector('#metric-point').textContent!=='—');
 assert.equal(await page.locator('#handles .handle').count(),4);
 assert.equal(await page.locator('#samples circle').count(),23);
 await page.screenshot({path:'/tmp/forma-desktop.png',fullPage:true});
 await page.locator('[data-preset="wave"]').click();
 assert.equal(await page.locator('[data-preset="wave"]').getAttribute('aria-pressed'),'true');
 await page.locator('#step-forward').click();
 assert.equal(await page.locator('#t-value').textContent(),'0.50');
 await page.locator('#step-back').click();
 assert.equal(await page.locator('#t-value').textContent(),'0.45');
 await page.locator('#toggle-construction').uncheck();
 assert.equal(await page.locator('#construction *').count(),0);
 await page.locator('#toggle-samples').uncheck();
 assert.equal(await page.locator('#samples *').count(),0);
 await page.locator('#toggle-tangent').uncheck();
 assert.equal(await page.locator('#tangent').getAttribute('visibility'),'hidden');
 await page.getByRole('button',{name:/P0 control point, x .*Arrow keys move x or y/}).focus();
 await page.keyboard.press('Shift+ArrowRight');
 assert.equal(await page.getByRole('spinbutton',{name:'P0 x coordinate'}).inputValue(),'108');
 await page.getByRole('spinbutton',{name:'P0 y coordinate'}).fill('800');
 await page.getByRole('spinbutton',{name:'P0 y coordinate'}).press('Tab');
 assert.equal(await page.getByRole('spinbutton',{name:'P0 y coordinate'}).inputValue(),'416');
 await page.locator('#reset').click();
 assert.equal(await page.getByRole('spinbutton',{name:'P0 y coordinate'}).inputValue(),'342');
 assert.equal(await page.locator('#toggle-construction').isChecked(),true);
 // Pointer drag tracks the translated SVG coordinates.
 const target=page.locator('[data-point="1"] .hit');
 const box=await target.boundingBox();
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
 await page.mouse.down();
 await page.mouse.move(box.x+box.width/2+38,box.y+box.height/2+24,{steps:8});
 await page.mouse.up();
 assert.notEqual(await page.getByRole('spinbutton',{name:'P1 x coordinate'}).inputValue(),'106');
 assert.notEqual(await page.getByRole('spinbutton',{name:'P1 y coordinate'}).inputValue(),'78');
 await page.locator('#play').click();
 await page.waitForFunction(()=>Number(document.querySelector('#t').value)>.48);
 await page.locator('#play').click();
 assert.equal(await page.locator('#play').getAttribute('aria-pressed'),'false');
 const download=page.waitForEvent('download');await page.locator('#download').click();const d=await download;assert.equal(d.suggestedFilename(),'forma-curve.svg');
 const exported=fs.readFileSync(await d.path(),'utf8');assert.ok(exported.includes('<svg')&&exported.includes('<path d="M ')&&!exported.includes('<script'));
 assert.equal(errors.length,0,errors.join('\n'));
 for(const width of [320,375,768,1024,1440]){await page.setViewportSize({width,height:900});await page.waitForTimeout(50);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`Horizontal overflow at ${width}`)}
 await page.setViewportSize({width:375,height:812});await page.locator('#reset').click();await page.screenshot({path:'/tmp/forma-mobile.png',fullPage:true});
 console.log('Browser PASS: render, presets, steps, layer toggles, keyboard moves, clamp, reset, drag, play/pause, download, 5 responsive widths, no runtime errors.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
