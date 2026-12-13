const {chromium}=require('playwright'),fs=require("node:fs"),http=require('node:http'),assert=require('node:assert/strict'),path=require('node:path')
const server=http.createServer((req,res)=>{let file=path.join("site",new URL(req.url,"http://localhost/").pathname.slice(8)||"index.html");if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}res.setHeader("Content-Type",file.endsWith(".css")?"text/css":file.endsWith(".js")?"text/javascript":"text/html");fs.createReadStream(file).pipe(res)})
;(async()=>{await new Promise(done=>server.listen(0,'127.0.0.1',done));const url='http://127.0.0.1:'+server.address().port+'/graphs/';const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu','--no-sandbox']});try{const page=await browser.newPage();page.on('pageerror',err=>console.log(err));page.setDefaultTimeout(3500);await page.goto(url);await page.waitForSelector('.node');const dot=fs.readFileSync("input/exhibit.dot","utf8");
const compressed=await page.evaluate(()=>LZString.compressToEncodedURIComponent('digraph workflow {start->end}'));
await page.goto(url+'?compressed='+compressed+'&engine=neato');
await page.waitForSelector('.node[data-id="start"]');assert.equal(await page.inputValue('#engine select'),'neato');
await page.click('#toggle-btn');await page.click('#toggle-btn');
await page.click('#share');await page.screenshot({path:'output/share.png'});
console.log('PASS compressed DOT link, neato and editor toggle');
await page.keyboard.press('Escape');await page.goto(url+'?raw='+encodeURIComponent('digraph tiny {x}'));await page.waitForSelector('.node[data-id="x"]');
await page.click('.node[data-id="x"]');assert.equal(await page.locator('#connections small').count(),2);
await page.fill('#note','Solo');await page.reload();await page.waitForSelector('.node');assert.equal(await page.inputValue('#note'),'Solo');
console.log('PASS isolated node and note refresh');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
