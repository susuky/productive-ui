const run=require('./browser.cjs'),fs=require('fs'),assert=require('node:assert/strict');
const tag=process.argv[2]||'check1',dir='output/'+tag;
fs.mkdirSync(dir,{recursive:true});
const sample=JSON.parse(fs.readFileSync('input/product/sample.json'));
const events=[];
function log(k,v){events.push({stage:k,at:new Date(),value:v});fs.writeFileSync(dir+'/events.json',JSON.stringify(events,null,2));console.log(k,JSON.stringify(v).slice(0,160))}
const open=async p=>{await p.reload();await p.waitForSelector('#paper [data-id]')};
const fields=async p=>p.locator('#edit input').evaluateAll(ns=>Object.fromEntries(ns.map(n=>[n.name,n.type==='number'?n.valueAsNumber:n.value])));
const selected=async p=>[await p.locator('#pages [aria-pressed=true]').innerText(),await p.locator('#number').innerText()];
const fill=async(p,n,v)=>{const f=p.locator('[name='+n+']');await f.fill(String(v));await f.press('Enter')};
const save=async(p,b,file)=>{
 const dl=p.waitForEvent('download',{timeout:3500});await b();const d=await dl;
 await d.saveAs(file);log('download',[d.suggestedFilename(),file,fs.statSync(file).size]);
};
async function importFile(p,file,m){
 await p.locator('summary')[m?'tap':'click']();
 const chooser=p.waitForEvent('filechooser',{timeout:3500});await p.locator('#import')[m?'tap':'click']();
 await (await chooser).setFiles(file);
 await p.locator('#toast').filter({hasText:typeof file==='string'?/Imported/:/Choose/}).waitFor();
}
async function drag(p,from,to){
 const touch=await p.evaluate(()=>navigator.maxTouchPoints>0);
 if(touch){
  const c=await p.context().newCDPSession(p);
  const dispatch=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
  await dispatch('touchStart',...from);
  for(let i=1;i<=5;i++)await dispatch('touchMove',from[0]+(to[0]-from[0])*i/5,from[1]+(to[1]-from[1])*i/5);
  await dispatch('touchEnd');await c.detach();await p.waitForTimeout(250);
 }else{
  await p.mouse.move(...from);await p.mouse.down();await p.mouse.move(...to,{steps:5});await p.mouse.up();
 }
}
async function legacy(fresh,root){
 root('input/product');const p=await fresh(1440,900);
 await p.locator('#pages button').nth(1).click();await p.locator('#list button').nth(3).click();
 await fill(p,'text','Old desk');await fill(p,'rotation',-3.875);await p.keyboard.press('Control+s');
 root('site');await open(p);assert.deepEqual(await selected(p),['Spare','#4']);
 assert.equal((await fields(p)).text,'Old desk');assert.equal((await fields(p)).rotation,-3.875);
 log('same-origin migration',{url:p.url(),sheet:await selected(p),data:await fields(p)});
 await p.context().close();
}
async function walk(fresh,w,h){
 const p=await fresh(w,h),m=w<700;
 const hit=async(sel,index=0)=>{const target=p.locator(sel).nth(index);await target[m?'tap':'click']()};
 const shot=label=>p.screenshot({path:dir+'/'+w+'-'+label+'.png'});
 const size=await p.evaluate(()=>({css:[innerWidth,innerHeight],touch:navigator.maxTouchPoints,scale:devicePixelRatio,scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight]}));
 log('start',size);assert.deepEqual(size.css,[w,h]);assert.deepEqual(size.scroll,[w,h]);assert.equal(size.touch>0,m);
 await shot('initial');if(!m)await save(p,()=>hit('#download'),dir+'/front.svg');
 if(m){
  await hit('#openList');await shot('inventory');await hit('#list button .detail',1);
 }else{
  await p.locator('#list button').first().focus();await p.keyboard.press('Tab');await p.keyboard.press('Enter');
  assert(await p.locator('#list button').nth(1).evaluate(el=>el===document.activeElement));
  await shot('keyboard');
 }
 assert.equal((await fields(p)).date,'2027-03-21');
 const b=await p.locator('[data-id="studio-21"]').boundingBox();
 const from=[b.x+b.width*.52,b.y+b.height*.5];
 await drag(p,from,[from[0]-b.width*.28,from[1]+b.height*.08]);
 const moved=await fields(p);log('drag '+w,moved);
 assert(moved.x<101&&moved.y>12);
 assert.match(await p.locator('#warning').innerText(),/Overlaps/);await shot('overlap');
 await hit('#clear');await p.locator('#clear').waitFor({state:'hidden',timeout:1200});assert.equal(await p.locator('#status').isDisabled(),true);
 log('move clear '+w,await fields(p));await shot('clear');
 await hit('#undo');assert.deepEqual(await fields(p),moved);
 await hit('#undo');assert.equal((await fields(p)).x,108);
 await fill(p,'x',102);assert(await p.locator('#status').isDisabled());
 await fill(p,'x',101.99);assert(!(await p.locator('#status').isDisabled()));
 await hit('#warning button');assert.deepEqual(await selected(p),['Front','#1']);
 await hit('#status');assert.deepEqual(await selected(p),['Front','#2']);
 await hit('#undo');assert.equal((await fields(p)).x,102);
 await hit('#undo');assert.equal((await fields(p)).x,108);
 await hit('#zoomIn');await hit('#zoomIn');await shot('zoom');
 await hit('#pan');const box=await p.locator('#paper').boundingBox();
 await drag(p,[w*.5,h*.4],[w*.44,h*.3]);
 const after=await p.locator('#paper').boundingBox();
 assert(Math.abs(box.y-after.y)>5);log('pan '+w,[box,after]);await hit('#fit');
 await hit('#pages button',1);await hit('[data-id="staff"]');
 assert.deepEqual(await selected(p),['Spare','#5']);
 if(m){await hit('#rename');await shot('copy')}
 await fill(p,'text','Desk & café');await fill(p,'date','2028-04-19');if(m)await hit('#done');
 for(const [n,v] of Object.entries({x:130.125,y:189.25,width:41.75,height:34.625,rotation:-17.375}))await fill(p,n,v);
 const desired=await fields(p);await hit('#right');assert.equal((await fields(p)).rotation,72.625);
 if(m)await hit('#undo');else await p.keyboard.press('Control+z');
 assert.deepEqual(await fields(p),desired);
 await hit('#arrows button',3);assert.equal((await fields(p)).x,131.125);await hit('#undo');
 if(m)await hit('#save');else await p.keyboard.press('Control+s');
 await open(p);assert.deepEqual(await selected(p),['Spare','#5']);assert.deepEqual(await fields(p),desired);
 log('saved '+w,desired);await shot('resume');

 const path=dir+'/'+w;
 await hit('summary');await save(p,()=>hit('#export'),path+'.json');
 const copy=JSON.parse(fs.readFileSync(path+'.json'));
 assert.equal(copy.version,1);assert.deepEqual(copy.selection,{page:'p-spare',sticker:'staff'});
 const expected=structuredClone(sample);Object.assign(expected.pages[1].stickers[4],desired);
 assert.deepEqual(copy.pages,expected.pages);
 if(m)await hit('summary');await save(p,()=>hit('#download'),path+'.svg');
 if(!m){await p.pdf({path:path+'.pdf',preferCSSPageSize:true,printBackground:true});await hit('#print');assert.equal(await p.locator('#output svg > g').count(),5)}
 await p.context().close();
 const q=await fresh(w,h);await importFile(q,path+'.json',m);
 assert.deepEqual(await selected(q),['Spare','#5']);assert.deepEqual(await fields(q),desired);
 log('fresh import '+w,await fields(q));await q.screenshot({path:path+'-reopened.png'});
 await q.locator('#save')[m?'tap':'click']();await open(q);assert.deepEqual(await fields(q),desired);
 await q.locator('#undo').isDisabled();
 await importFile(q,{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"version":1,"pages":[null]}')},m);
 assert.deepEqual(await fields(q),desired);assert.match(await q.locator('#toast').innerText(),/Choose/);
 await importFile(q,'input/product/sample.json',m);assert.deepEqual(await selected(q),['Front','#1']);
 await q.locator('#undo')[m?'tap':'click']();assert.deepEqual(await selected(q),['Spare','#5']);assert.deepEqual(await fields(q),desired);
 log('bad import, original JSON and undo '+w,await selected(q));await q.context().close();
}
run(async(fresh,root)=>{
 await legacy(fresh,root);
 for(const [w,h] of [[1440,900],[320,480],[390,640]]){
   try{await walk(fresh,w,h)}catch(err){log('FAILED '+w,String(err.stack));process.exitCode=1}
 }
});
