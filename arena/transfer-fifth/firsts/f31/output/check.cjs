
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
 for(const size of [1440,390,320]){
 const touch=size<600;
 const context=await browser.newContext({viewport:{width:size,height:size===320?670:844},hasTouch:touch,isMobile:touch});
 const p=await context.newPage();p.setDefaultTimeout(3000);
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('request',req=>{if(req.url().startsWith('http')&&!req.url().startsWith(url))errors.push(req.url())});
 const l=q=>p.locator(q),click=q=>l(q)[touch?'tap':'click'](),act=action=>click(`[data-act="${action}"]`),fill=(sel,v)=>l(sel).fill(v);
 const row=(i,q)=>`.row[data-index="${i}"] ${q}`;
 const results=()=>l('[data-result]').allTextContents();
 const gap=async(...nums)=>assert.deepStrictEqual(await results(),nums);
 const screenshot=async name=>p.screenshot({path:`output/${size}-${name}.png`});
 const checkWidth=async label=>{
  const extra=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('dialog[open]')].map(el=>el.scrollWidth-el.clientWidth)]);
  assert(Math.max(...extra)<=1,`${label} overflow ${extra}`);
 };
 const upload=async data=>{
  const [file]=await Promise.all([p.waitForEvent('filechooser'),click('nav [data-act=import]')]);
  await file.setFiles({name:'assembly.json',mimeType:'application/json',buffer:Buffer.from(typeof data==='string'?data:JSON.stringify(data))});
 };
 const download=async kind=>{
  await act('export');const file=p.waitForEvent('download');await act(kind);
  const handle=await file;
  const name=`output/${size}-export.${kind}`;await handle.saveAs(name);return fs.readFileSync(name,'utf-8');
 };
 const save=async name=>{
  await act('save');await fill('form [name=name]',name);await click('form button[type=submit]');
  await l('#modal').waitFor({state:'hidden'});
 };
 try{
 await p.goto(url);await checkWidth('initial');await gap('0.115','0.200','0.305');
 assert.equal(await l('#condition').textContent(),'Clearance');
 assert.deepEqual(await l('.rank b').allTextContents(),['0.075','0.070','0.035','0.010']);
 if(touch){await act('expand');await click('[data-rank="2"]');assert(await l(row(2,'[data-field=upper]')).evaluate(el=>el===document.activeElement));await p.evaluate(()=>window.scrollTo(0,0))}
 log(size+' initial limits and ranking');
 await click('[data-unit="µm"]');await gap('115','200','305');await click('[data-unit="mm"]');
 await l(row(0,'.unit')).selectOption('µm');await gap('0.115','0.200','0.305');
 assert.deepEqual(await l(row(0,'input')).evaluateAll(nodes=>nodes.map(n=>n.value)),['32500','-25','+50']);
 await l(row(0,'.unit')).selectOption('mm');
 await click(row(3,'[data-sign="-1"]'));await gap('0.015','0.100','0.205');
 if(touch)await click('.history [data-act="undo"]');
 else await p.keyboard.press('Control+z');
 await gap('0.115','0.200','0.305');
 await click('.history [data-act=redo]');await gap('0.015','0.100','0.205');
 await click('.history [data-act=undo]');
 log(size+' unit conversion, sign, undo, redo');
 await save('Drawing 1');await fill(row(2,'[data-field=upper]'),'150');await p.keyboard.press('Tab');
 await gap('-0.010','0.200','0.305');
 assert.equal(await l('#condition').textContent(),'Possible interference');
 await save('Trial B');await act('compare');
 await l('#reference').selectOption('2');await checkWidth('compare');await screenshot('compare');
 assert.equal(await l('#comparison tbody td').nth(3).textContent(),'-0.125');
 await l('#candidate').selectOption('1');
 assert.equal(await l('#comparison tbody td').nth(3).textContent(),'-0.125');
 await l('#candidate').selectOption('0');await act('pin');await l('#pinned').waitFor();
 await p.reload();await gap('-0.010','0.200','0.305');await screenshot('pinned');
 await act('open');await click('[data-version="1"]');await gap('0.115','0.200','0.305');
 assert.deepEqual(JSON.parse(await download('json')),example);
 log(size+' two named versions, saved/current comparison, two-version comparison, reload, reopen, JSON');
 await fill(row(1,'[data-field=lower]'),'0.2');await gap('—','—','—');await act('save');assert(!await l('#modal').isVisible());
 await screenshot('invalid');await click('.history [data-act=undo]');await gap('0.115','0.200','0.305');
 await upload('{broken');await l('#modal[open]').waitFor();assert.equal(await l('#modal-title').textContent(),'Import failed');await act('close');
 const dup=structuredClone(alt);dup.dimensions[1].id='P1';await upload(dup);await l('#modal[open]').waitFor();assert.match(await l('#body').textContent(),/already used/);await act('close');await gap('0.115','0.200','0.305');
 await upload(alt);await l('#title').filter({hasText:'Press'}).waitFor();await gap('-0.110','0.000','0.050');
 await checkWidth('duplicate names');await screenshot('alt');
 assert.deepEqual(JSON.parse(await download('json')),alt);
 const csv=await download('csv');
 assert.equal(csv.split('\r\n')[0],'assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm');
 assert(csv.includes('"set, ""A""","Press, ""left"" µm",P2,"Ring, ""two""",-1,1000,-10,80,µm,0.090,0.000,-0.110,0.050'));
 log(size+' invalid edit/import recovery, duplicate labels, JSON round trip and escaped CSV');
 await act('new');await fill('form [name=name]','Axial test');await fill('form [name=id]','axle');await click('form button');await act('add');
 await fill('form [name=name]','Flange');await fill('form [name=id]','f');
 await fill('form [name=nominal]','0');await fill('form [name=lower]','-0.001');await click('form button');assert.match(await l('.form-error').textContent(),/plus lower/);
 await fill('form [name=lower]','0');await click('form button');await gap('0.000','0.000','0.000');
 assert.equal(await l('#condition').textContent(),'Just touching');
 await click(row(0,'.more'));await act('duplicate');await click(row(1,'.more'));await act('up');
 assert.equal(await l(row(1,'.part code')).textContent(),'f');
 await click(row(1,'.part'));await fill('form [name=nominal]','2');await l('form [name=direction]').selectOption('-1');await l('form [name=unit]').selectOption('µm');
 assert.equal(await l('form [name=nominal]').inputValue(),'2000');
 await click('form button');await gap('-2.000','-2.000','-2.000');assert.equal(await l('#condition').textContent(),'Interference');
 await click(row(0,'.more'));await act('remove');assert.equal(await l('.row').count(),1);
 await click('.history [data-act=undo]');assert.equal(await l('.row').count(),2);
 log(size+' new/add/validation/duplicate/reorder/edit/convert/remove/undo/zero/interference');
 await checkWidth('end');assert.deepEqual(errors,[]);
 }catch(err){console.error('FAILED AT',size);await screenshot('failure');throw err}
 finally{await context.close()}
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>www.close());

