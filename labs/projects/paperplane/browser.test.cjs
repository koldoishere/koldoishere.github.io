const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const types={'.html':'text/html','.css':'text/css','.mjs':'text/javascript'};
const server=http.createServer((req,res)=>{const p=path.resolve(__dirname,req.url==='/'?'index.html':'.'+req.url);if(!p.startsWith(__dirname+'/')){res.writeHead(403).end();return}fs.readFile(p,(e,b)=>{if(e){res.writeHead(404).end();return}res.writeHead(200,{'Content-Type':types[path.extname(p)]||'text/plain'}).end(b)})});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try {
browser=await chromium.launch({headless:true,...(process.env.PAPERPLANE_CHROMIUM?{executablePath:process.env.PAPERPLANE_CHROMIUM}:{})});
const page=await browser.newPage({viewport:{width:1440,height:980}});const errors=[];page.on('pageerror',err=>errors.push(err.message));
await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForSelector('.preview-field');
assert.equal(await page.locator('.preview-field').count(),4);
await page.getByRole('button',{name:'Test submission'}).click();assert.equal(await page.locator('[aria-invalid=true]').count(),3);
await page.locator('#preview-f1').fill('Sample person');await page.locator('#preview-f2').fill('sample@example.com');await page.locator('#preview-f3').selectOption('Website');
await page.getByRole('button',{name:'Test submission'}).click();assert.match(await page.locator('#preview-result').textContent(),/Preview passed/);assert.equal(await page.locator('#preview-f1').inputValue(),'');
await page.getByRole('button',{name:'+ Add field'}).click();await page.locator('#field-label').fill('Sample consent');await page.locator('#field-type').selectOption('checkbox');await page.locator('#required').check();assert.equal(await page.locator('.preview-field').count(),5);
await page.getByRole('button',{name:'Move Sample consent up'}).click();assert.equal(await page.locator('.preview-field').nth(3).locator('input').getAttribute('type'),'checkbox');
await page.reload();await page.waitForSelector('.preview-field');assert.equal(await page.locator('.preview-field').count(),5);
await page.getByRole('button',{name:'Narrow preview'}).click();assert.ok(await page.locator('#paper').evaluate(el=>el.clientWidth<=320));
await page.setViewportSize({width:375,height:800});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await page.getByRole('button',{name:'Edit question Sample consent'}).click();await page.getByRole('button',{name:'Remove',exact:true}).click();assert.equal(await page.locator('.preview-field').count(),4);
const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export schema'}).click()]);assert.equal(download.suggestedFilename(),'paperplane-schema.json');
assert.deepEqual(errors,[]);console.log('Paperplane browser regression passed.');
} finally {if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
