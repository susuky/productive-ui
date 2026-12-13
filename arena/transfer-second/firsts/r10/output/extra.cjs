const {chromium}=require('playwright'),fs=require("node:fs"),http=require('node:http'),assert=require('node:assert/strict'),path=require('node:path')
const server=http.createServer((req,res)=>{let file=path.join("site",new URL(req.url,"http://localhost/").pathname.slice(8)||"index.html");if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}res.setHeader("Content-Type",file.endsWith(".css")?"text/css":file.endsWith(".js")?"text/javascript":"text/html");fs.createReadStream(file).pipe(res)})
;(async()=>{await new Promise(done=>server.listen(0,'127.0.0.1',done));const url='http://127.0.0.1:'+server.address().port+'/graphs/';const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu','--no-sandbox']});try{const page=await browser.newPage();page.on('pageerror',err=>console.log(err));page.setDefaultTimeout(3500);await page.goto(url);await page.waitForSelector('.node');const dot=fs.readFileSync("input/exhibit.dot","utf8");
await page.click('#search');await page.fill('#search','review');assert.equal(await page.locator('#list .row').count(),2);
await page.click('#list [data-id="review_access"]');await page.fill('#note','Write');await page.click('#deleteNote');assert.equal(await page.locator('#noteCount').textContent(),'0');
await page.click('#close');await page.locator('[data-id="draft"].node').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('#identity code').textContent(),'draft');
console.log('PASS node filter, note removal and keyboard activation');
const region=await page.locator('#review').boundingBox();
const pan=()=>page.evaluate(()=>svgPanZoom(document.querySelector('#review svg')).getPan());
const c1=await pan();await page.mouse.move(region.x+80,region.y+80);await page.mouse.down();await page.mouse.move(region.x+115,region.y+120,{steps:5});await page.mouse.up();await page.waitForTimeout(300);
const c2=await pan();console.log({c1,c2});assert(Math.abs(c1.x-c2.x)>10);
await page.reload();await page.waitForSelector('.node');await page.waitForTimeout(350);
const c3=await pan();console.log({c3});assert(Math.abs(c3.x-c2.x)<1 && Math.abs(c3.y-c2.y)<1);
console.log('PASS drag to pan and refresh restore');
await page.click('#share');
await page.setInputFiles('#file',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{')});await page.waitForSelector('#sharing:text("Could not")');await page.click('#dotLink');
let simple=await page.inputValue('#shareurl');const second=await browser.newPage();second.setDefaultTimeout(3500);await second.goto(simple);await second.waitForSelector('.node');assert.equal(await second.evaluate(()=>GraphvizOnline.editor.getValue()),dot);
await second.goto(url+'?presentation=hide-options,show-download#'+encodeURIComponent('digraph G {y->z}'));await second.waitForSelector('.node');assert(await second.isVisible('#download'));assert(!(await second.isVisible('#share')));assert(!(await second.isVisible('#inspector')));
console.log('PASS invalid upload, DOT-only legacy link and presentation visibility');
await page.keyboard.press('Escape');
await page.click('#editor');await page.keyboard.press('Control+f');await page.waitForSelector('.ace_search');await page.keyboard.press('Escape');
console.log('PASS Ace search keyboard shortcut');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
