
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict');
const example=JSON.parse(fs.readFileSync('input/cover.json'));
const alt={id:'set, "A"',name:'Press, "left" µm',dimensions:[
 {id:'P1',name:'Ring, "two"',direction:1,nominal:1,lower:-.03,upper:.04,unit:'mm'},
 {id:'P2',name:'Ring, "two"',direction:-1,nominal:1000,lower:-10,upper:80,unit:'µm'}
]};
const www=http.createServer((req,res)=>{
 const path=req.url.replace(/^\/fixture\/product\//,'')||'index.html';
 if(!['index.html','style.css','app.js'].includes(path)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':path.endsWith('html')?'text/html':path.endsWith('js')?'text/javascript':'text/css'});
 res.end(fs.readFileSync('site/'+path));
});
function log(text){console.log('PASS',text)}
(async()=>{
 await new Promise(ok=>www.listen(0,'127.0.0.1',ok));
 const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox']});
 const url=`http://127.0.0.1:${www.address().port}/fixture/product/`;
 let errors=[];
 try{

 const edge=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width:320,height:640}});
 const p=await edge.newPage();
 p.on('pageerror',e=>errors.push(String(e)));
 p.setDefaultTimeout(3200);
 await p.goto(url);
 const click=q=>p.locator(q).tap();
 const values=()=>p.locator('#metrics b').allTextContents();
 const upload=async d=>{
  await p.locator('#file').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(d))});
  await p.waitForFunction(id=>document.getElementById('aid').textContent===id,d.id);
 };
 await upload(JSON.parse(fs.readFileSync('output/320-export.json')));
 assert.deepEqual(await values(),['-0.110','0.000','0.050']);
 log('Exported JSON opens in a fresh browser context');
 const shifted={name:'Bearing shim selection between opposing axial faces',id:'support-A2',dimensions:[
  {id:'w1',name:'Long name for a shared spacer part',nominal:1,direction:1,lower:.005,upper:.016,unit:'mm'},
  {id:'w2',name:'Long name for a shared spacer part',nominal:1000,direction:-1,lower:-16,upper:-5,unit:'µm'}
 ]};
 await upload(shifted);
 assert.deepEqual(await values(),['0.010','0.000','0.032']);
 assert.deepEqual(await p.locator('.rank code').allTextContents(),['w1','w2']);
 assert.equal(await p.locator('.rank.top').count(),2);
 await click('#expand');await p.waitForTimeout(220);
 await p.screenshot({path:'output/edge-long.png'});
 for(const width of [320,390,620,621,768,870,871,980,1100,1440]){
  await p.setViewportSize({width,height:700});
  const dims=await p.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,over:[...document.querySelectorAll('.tick span')].map(el=>el.getBoundingClientRect()).some((r,i,all)=>i&&all[i-1].right>r.left)}));
  assert.equal(dims.width,width,'viewport true width');assert.equal(dims.scrollWidth,width,'document overflow');assert.equal(dims.over,false,'overlapping scale values '+width);
 }
 log('One-sided mixed deviations, nominal outside limits, equal contributors with duplicate long names, 10 responsive widths and scale spacing');
 await p.setViewportSize({width:320,height:378});
 await click('[data-act=add]');await p.locator('form input[name=name]').fill('Rim');await p.locator('form input[name=nominal]').fill('10');
 await p.locator('form button').scrollIntoViewIfNeeded();
 await p.screenshot({path:'output/edge-short-dialog.png'});
 await click('form button');assert.equal(await p.locator('.row').count(),3);
 log('Short 320x378 viewport can reach and submit the add form');
 await p.locator('.row[data-index="1"] [data-field=lower]').fill('2.3');
 assert.deepEqual(await values(),['—','—','—']);await p.reload();
 assert.deepEqual(await values(),['10.010','10.000','10.032']);
 log('Invalid fractional µm edit suppresses stale results and preserves prior valid autosave');
 await p.setViewportSize({width:320,height:610});
 await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error('Storage denied')}});
 await click('[data-act=save]');await click('form button');
 assert.match(await p.locator('.form-error').textContent(),/storage is unavailable/);
 await p.screenshot({path:'output/edge-storage.png'});
 await click('[data-act=close]');await click('[data-act=open]');assert.equal(await p.locator('[data-version]').count(),0);
 log('Simulated save failure gives a file-export recovery message and creates no bogus version');
 await edge.close();
 assert.deepEqual(errors,[]);

 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>www.close());

