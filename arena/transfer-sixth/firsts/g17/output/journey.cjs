const fs=require('fs'),assert=require('node:assert/strict');
const sample=JSON.parse(fs.readFileSync('input/product/sample.json'));
const pass=process.argv[2]||'run1';
const out=id=>'output/'+pass+'-'+id;
function ui(p,size) {
 const w=size[0], mobile=w<600;
 const act=selector=>p.locator(selector)[mobile?'tap':'click']();
 const field=name=>p.locator('[name='+name+']');
 const input=async(name,value)=>{
   await field(name)[mobile?'tap':'click']();await field(name).fill(String(value));await field(name).press('Enter')
 };
 const val=name=>field(name).inputValue();
 const capture=id=>p.screenshot({path:out(w+'-'+id+'.png')});
 const saveDownload=async (id,file)=>{
   if(id==='#export') await act('summary');
   const event=p.waitForEvent('download');await act(id); const f=await event;await f.saveAs(out(file));console.log('Downloaded',f.suggestedFilename())
 };
 const pick=async file=>{
   await act('summary');const event=p.waitForEvent('filechooser');await act('#import');await (await event).setFiles(file);await p.waitForFunction(()=>!document.querySelector('#file').value);
 };
 const check=async (name,expected)=>assert.equal(await val(name),String(expected),name);
 const reload=async()=>{await p.reload();await p.waitForSelector('#pages button')};
 return {act,field,input,val,capture,saveDownload,pick,check,reload,mobile};
}
async function drag(p,mobile){
 const area=await p.locator('#paper').boundingBox(),scale=area.width/210;
 const x=area.x+150*scale,y=area.y+35*scale;
 if (mobile) {
   const cdp=await p.context().newCDPSession(p);
   for(const dx of [0,-5,-10,-12,null])await cdp.send('Input.dispatchTouchEvent',{type:dx===0?'touchStart':dx===null?'touchEnd':'touchMove',touchPoints:dx===null?[]:[{x:x+dx*scale,y}]});
   await cdp.detach()
 }else{
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-12*scale,y,{steps:5});await p.mouse.up()
 }
}
require('./common.cjs')(async ({open,sizes,url})=>{
 const original=await open(sizes[0],async p=>{
   await p.route('**/*',r=>{
     const f=r.request().url().slice(url.length)||'index.html';
     if(!['index.html','app.js','style.css','sample.json'].includes(f))return r.abort();
     return r.fulfill({path:'input/product/'+f});
   });
 });
 const old=ui(original,sizes[0]);
 await old.act('#pages button:nth-child(2)');await old.act('#list button:nth-child(4)');
 await old.input('text','Saved from v1');await old.input('rotation','-5.625');await old.input('x','61.375');await old.act('#save');
 const legacy=await original.evaluate(()=>JSON.parse(localStorage.getItem('paperform:'+location.pathname)));
 fs.writeFileSync(out('legacy.json'),JSON.stringify(legacy));
 await original.unroute('**/*');await old.reload();await old.check('text','Saved from v1');await old.check('rotation','-5.625');await old.check('x','61.375');
 await old.saveDownload('#export','legacy-portable.json');
 const {selection,...oldProject}=JSON.parse(fs.readFileSync(out('legacy-portable.json')));
 assert.deepEqual(oldProject,legacy.project);assert.deepEqual(selection,{page:'p-spare',sticker:'desk'});
 console.log('PASS original browser save → revised page, all data and selection');
 await original.context().close();
 for (const size of sizes){
   const w=size[0],p=await open(size),{act,field,input,val,capture,saveDownload,pick,check,reload,mobile}=ui(p,size);
   const box=await p.locator('#paper').boundingBox();
   assert(box.y>=0 && box.y+box.height<=size[1]);assert(Math.abs(box.width/box.height-210/297)<.001);
   const inView=async()=>{
     const positions=await p.evaluate(()=>['#paper','[name=x]','[name=y]','[name=width]','[name=height]','[name=rotation]','#current','#neighbor','#distance','#undo','#save'].map(s=>{
       const el=document.querySelector(s),b=el.getBoundingClientRect();return [s,b.x,b.y,b.width,b.height,b.y>=0 && b.bottom<=innerHeight && b.x>=0 && b.right<=innerWidth && b.width>0]
     }));assert.deepEqual(positions.filter(p=>!p[5]),[]);return positions;
   };
   fs.writeFileSync(out(w+'-positions.json'),JSON.stringify(await inView()));
   if (mobile){p.on("console",m=>console.log(m.text()));await p.evaluate(()=>{for(const e of ["pointerdown","pointermove","pointercancel","pointerup","gotpointercapture","lostpointercapture"])document.addEventListener(e,t=>console.log(e,t.target.tagName,t.clientX,t.clientY),true)})} await drag(p,mobile);console.log(w,'drag to',await val('x'),await p.innerText('#warning'));
   assert(Number(await val('x'))<102);await act('#undo');await check('x',108);
   if(mobile){
    await act('#show-list'); await act('#list button:first-child .chip'); await check('date','2027-03-20');
    await act('#show-list'); await act('#list button:nth-child(2) .copy');await check('date','2027-03-21');
    const label=p.locator('.metrics label').first(),b=await label.boundingBox();
    await p.touchscreen.tap(b.x+6,b.y+8);
    assert.equal(await p.evaluate(()=>document.activeElement.name),'x');
   } else {
    await p.locator('#list button:first-child').focus();await p.keyboard.press('Tab');await p.keyboard.press('Enter');
    assert(await p.locator('#list button:nth-child(2)').evaluate(e=>e===document.activeElement));
    await check('date','2027-03-21');
   }
   await input('x',99);await inView();await capture('overlap');
   assert.match(await p.innerText('#distance'),/Overlap\s*3 mm/);assert.match(await p.innerText('#neighbor'),/2027-03-20/);
   await act('#neighbor');await check('date','2027-03-20');await act('#status');await check('date','2027-03-21');
   await act('#fix');await check('x',105);await inView();await act('#undo');await check('x',99);
   await act('#save');await act('#save');await act('#redo');await check('x',105);
   await input('x',102);assert.match(await p.innerText('#distance'),/Touching/);assert.equal(await p.locator('#status').getAttribute('data-state'),'close');
   await input('x',104.25);assert.match(await p.innerText('#distance'),/2.25 mm/);await capture('tight');
   await input('x',108);await input('y',1.5);assert.match(await p.innerText('#distance'),/Outside/);await capture('edge');await act('#fix');await check('y',5);await act('#undo');await check('y',1.5);
   await input('y',12);await act('#right');await check('rotation',90);await act('#left');await check('rotation',0);
   if(!mobile){await p.keyboard.press('Control+z');await check('rotation',90);await p.keyboard.press('Control+Shift+z');await check('rotation',0)}
   await input('rotation',-11.875);await capture('rotated');await act('#undo');await check('rotation',0);
   await saveDownload('#download',w+'-front.svg');
   if(w===1440){await p.pdf({path:out('front.pdf'),preferCSSPageSize:true,printBackground:true})}
   console.log('PASS',w,'drag, choose, collision, correction, contact, edge, rotation, history');
   await act('#pages button:nth-child(2)');await act('[data-id=desk]');
   const changes={x:63.125,y:76.875,width:58.625,height:29.25,rotation:-7.125,text:'Desk & Café <A>',date:'2027-03-22'};
   for(const [key,v] of Object.entries(changes)){
     if(key==='text' && mobile)await act('#show-text');
     await input(key,v);await check(key,v);
   }
   if(mobile)await act('#show-text');
   if(!mobile)await p.keyboard.press('Control+s');else await act('#save');
   await reload();for(const [key,v] of Object.entries(changes))await check(key,v);
   await capture('resumed');await saveDownload('#export',w+'-portable.json');
   const data=JSON.parse(fs.readFileSync(out(w+'-portable.json'))),expected=structuredClone(sample);
   Object.assign(expected.pages[1].stickers[3],changes);
   expected.selection={page:'p-spare',sticker:'desk'};
   assert.deepEqual(data,expected);
   await saveDownload('#download',w+'-spare.svg');
   if(w===1440){await p.pdf({path:out('spare.pdf'),preferCSSPageSize:true,printBackground:true})}
   if(!mobile){await act('#print');await p.waitForSelector('#output svg',{state:'attached'});assert.equal(await p.locator('#output svg > g').count(),5)}; const recipient=await open(size),next=ui(recipient,size);
   await next.pick({name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{"pages":[]}')});
   assert.match(await recipient.innerText('#toast'),/Choose a Paperform/);await next.check('date','2027-03-20');
   await next.pick(out(w+'-portable.json'));for(const [key,v] of Object.entries(changes))await next.check(key,v);
   await next.act('#undo');await next.check('text','Studio pass');await next.act('#redo');await next.check('rotation',-7.125);
   await next.input('x',64.875);await next.act('#save');await next.reload();await next.check('x',64.875);
   await next.saveDownload('#export',w+'-recipient.json');
   expected.pages[1].stickers[3].x=64.875;
   assert.deepEqual(JSON.parse(fs.readFileSync(out(w+'-recipient.json'))),expected);
   await next.pick('input/product/sample.json');await next.check('date','2027-03-20');
   console.log('PASS',w,'save/reopen, JSON and SVG, invalid import, retry, undo and redo, new context continuation, original import');
   await recipient.context().close();await p.context().close();
 }
});
