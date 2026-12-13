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
 await open(p);
 await p.selectOption('#node','review_access');
 await p.fill('#note','專案記錄\n💚');
 await p.click('#all');await p.click('#incoming .direction');
 await p.click('#plus');await p.click('#plus');
 await p.mouse.move(940,410);await p.mouse.down();await p.mouse.move(850,370,{steps:5});await p.mouse.up();
 await p.waitForTimeout(260);
 const data=page=>page.evaluate(()=>JSON.parse(LZString.decompressFromEncodedURIComponent(location.hash.slice(11))));
 await p.click('#share');const link=await prop(p,'#shareurl');
 await open(m,link);await shot(m,'fresh-mobile');
 const a=await data(p),b=await data(m);
 console.log('camera transfer',a.view,b.view);
 for(const key of ['zoom','x','y'])assert.ok(Math.abs(a.view[key]-b.view[key])<.1);
 assert.equal(await prop(m,'#note'),'專案記錄\n💚');
 assert.equal(await prop(m,'#node'),'review_access');assert.ok(await m.isChecked('#all'));
 assert.equal(await m.getAttribute('#incoming .direction','aria-pressed'),'true');
 console.log('PASS pan, zoom, reading mode, note text in a fresh browser context');
 await m.tap('#delete');assert.equal(await m.innerText('#count'),'0');
 await m.reload();await m.waitForSelector('.node[data-dir=selected]');assert.equal(await prop(m,'#note'),'');
 console.log('PASS deletion through reload');
 await p.keyboard.press('Escape');
 await p.locator('#editor').click();
 await p.keyboard.press('Control+f');
 await p.waitForSelector('.ace_search');await p.keyboard.press('Escape');
 await p.keyboard.press('Control+End');await p.keyboard.type('// Edited using Ace');
 await p.waitForTimeout(450);
 assert.ok((await p.evaluate(()=>GraphvizOnline.editor.getValue())).endsWith('// Edited using Ace'));
 await p.keyboard.press('Control+z');await p.waitForTimeout(450);
 assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getValue()),source);
 console.log('PASS Ace find, real typing, undo');
 for(const w of [320,360,414,720,768,950,1280]){
   await p.setViewportSize({width:w,height:740});await p.waitForTimeout(60);
   console.log('width',w,await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('#review').offsetWidth,document.querySelector('#tools').scrollWidth]));
 }
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.log(e.stack);process.exitCode=1});

