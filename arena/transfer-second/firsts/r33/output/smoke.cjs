const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const assert=require('node:assert/strict');
const source=fs.readFileSync('input/exhibit.dot','utf8');
const server=http.createServer((req,res)=>{
 const target=decodeURIComponent(req.url.split('?')[0]).replace(/^\/workspace\//,'site/');
 const file=target.endsWith('/')?target+'index.html':target;
 if(!file.startsWith('site/')||file.includes('..')||!fs.existsSync(file)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({'.js':'text/javascript','.html':'text/html','.css':'text/css','.dot':'text/plain'})[path.extname(file)]||'text/plain');res.end(fs.readFileSync(file));
});
(async()=>{
 await new Promise(done=>server.listen(0,'127.0.0.1',done));
 const url='http://127.0.0.1:'+server.address().port+'/workspace/';
 let browser;
 try{
 browser=await chromium.launch({headless:true,args:['--disable-gpu']});
 const newPage=async(width,height,touch=false)=>{
   const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,acceptDownloads:true});
   page.setDefaultTimeout(2600);
   page.on('pageerror',e=>console.log('PAGE ERROR',e.stack));
   page.on('console',e=>{if(e.type()==='error')console.log('console error',e.text())});
   return page;
 };
 const shot=async(p,n)=>p.screenshot({path:'output/'+n+'.png'});
 const prop=(page,id)=>page.locator(id).inputValue();
 const open=async(page,link=url)=>{
  await page.goto(link);
  await page.waitForTimeout(380);
  console.log('open',await page.evaluate(()=>[innerWidth,innerHeight,document.querySelector('#status').textContent,document.querySelector('#error').textContent,document.querySelector('#node').value,document.querySelectorAll('.node').length,document.documentElement.scrollWidth]));
 };
 const p=await newPage(1366,820),m=await newPage(390,844,true);
 await open(p);await shot(p,'desktop');
 await open(m);await shot(m,'phone');
 const node=name=>'g.node[data-node-id="'+name+'"]';
 await p.locator(node('review_design')).click();
 console.log(await p.locator('#details').innerText());
 await p.fill('#note','Design Ω 🐦');
 await p.locator(node('review_access')).click();
 await p.fill('#note','Access note');
 await p.click('#all'); await p.click('#outgoing .direction');
 await p.click('#plus');await p.waitForTimeout(250);
 await p.click('#share');await shot(p,'share');
 const link=await prop(p,'#shareurl');
 console.log('link',link.length);
 const dl=await Promise.all([p.waitForEvent('download'),p.click('#bundle')]);
 await dl[0].saveAs('output/handoff.json');
 console.log('handoff',JSON.parse(fs.readFileSync('output/handoff.json','utf8')));
 await open(m,link);await shot(m,'received');
 assert.equal(await prop(m,'#note'),'Access note');
 await m.selectOption('#node','review_design');
 assert.equal(await prop(m,'#note'),'Design Ω 🐦');
 await m.click('#back');
 assert.equal(await prop(m,'#node'),'review_access');
 console.log('PASS shared link and distinct notes, keyboard history');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.log(e.stack);process.exitCode=1});

