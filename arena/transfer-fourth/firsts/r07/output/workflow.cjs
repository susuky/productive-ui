const assert=require('node:assert/strict');
require('./lab.cjs')(async({browser,origin,site,before,fs})=>{
const input=JSON.parse(fs.readFileSync('input/samples/evening.json'));
const saved=p=>p.evaluate(()=>JSON.parse(localStorage['checkin-desk/v1']));
const file=(name,text)=>({name,mimeType:'application/json',buffer:Buffer.from(text)});
const errors=[],runs=[];
const done=(...x)=>{console.log(...x);runs.push(x)};
const out=process.argv[2]||'path';
async function fresh(width=360,height=568,initial=site){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<800,hasTouch:width<800});
 p.setDefaultTimeout(3500);p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(!r.url().startsWith(origin)&&!r.url().startsWith('blob:'))errors.push('external '+r.url())});
 await p.goto(initial);
 assert(await p.evaluate(()=>[...document.images].every(image=>image.naturalWidth>0)));
 return p;
}
const screenshot=(p,label)=>p.screenshot({path:'output/'+out+'-'+label+'.png'});
const focus=p=>p.evaluate(()=>{const x=document.activeElement;return [x.id||x.className,x.closest('li')?.dataset.id||null,x.getBoundingClientRect().top]});
const upload=async (p,fileName,sel='[data-import]:visible')=>{
 const [f]=await Promise.all([p.waitForEvent('filechooser'),p.locator(sel).click()]);
 await f.setFiles(fileName);
};
const download=async(p,id,path)=>{
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click(id)]);
 await dl.saveAs(path);return fs.readFileSync(path,'utf8')
};
const touch=async(p,selector,side=0)=>{
 const detail=await p.evaluate(({selector,side})=>{
  const el=document.querySelector(selector),r=el.getBoundingClientRect();
  const x=Math.round(side<0?r.left+5:side>0?r.right-5:r.left+r.width/2),y=Math.round(r.top+r.height/2);
  const hit=document.elementFromPoint(x,y);
  return {selector,x,y,hit:hit?.closest('button')?.outerHTML.slice(0,160),ok:el.contains(hit),h:r.height}
 },{selector,side});
 assert.ok(detail.ok,JSON.stringify(detail));assert.ok(detail.h>=44);await p.touchscreen.tap(detail.x,detail.y);
 return detail;
};
const expectEditor=async(p,id,notes)=>{assert.equal(await p.inputValue('#notes'),notes);assert.equal((await saved(p)).selectedId,id)};
try{
 // Upgrade original session with selected and undo pointing to different IDs.
 const p=await fresh(360,568,before);await p.click('#sample');await p.waitForSelector('tr[data-selected=true]');
 await p.goto(site);assert.deepEqual(await saved(p),input);assert.equal(await p.locator('[data-selected=true]').getAttribute('data-id'),'p011');
 assert.equal(await p.locator('.row').count(),7);
 await touch(p,'#undo');assert.match(await p.innerText('#who'),/王博文.*C112/);assert.match(await p.innerText('#change'),/未報到/);
 await p.keyboard.press('Escape');assert.equal((await focus(p))[0],'undo');
 await touch(p,'#undo');await touch(p,'#apply');let data=await saved(p);assert.equal(data.selectedId,'p011');assert.equal(data.undo,null);
 assert.equal(data.attendees[11].checkedIn,false);assert.deepEqual(data.attendees[10],input.attendees[10]);
 assert.equal(await p.innerText('#count'),'4');
 done('upgrade + undo C112 while C111 selected + Escape/return',await focus(p));
 await p.selectOption('#session','all');await p.fill('#query','jOrDaN');assert.equal(await p.locator('.row').count(),2);
 await screenshot(p,'same-name');
 await touch(p,'[data-id=p009] .quick',-1);data=await saved(p);
 assert.deepEqual(data.attendees[1],input.attendees[1]);assert.equal(data.attendees[8].checkedIn,true);
 assert.equal(data.selectedId,'p009');assert.equal(data.undo.id,'p009');assert.equal(data.filters.query,'jOrDaN');
 const after=await focus(p);
 await touch(p,'#undo');assert.match(await p.innerText('#who'),/Jordan Lee.*C109/);
 await touch(p,'#apply');assert.deepEqual((await saved(p)).attendees[8],input.attendees[8]);
 await touch(p,'[data-id=p002] .quick',1);assert((await saved(p)).attendees[1].checkedIn);
 done('same name, ordinary left-edge tap C109, no scroll to undo, right-edge C102',after,await focus(p));
 await p.fill('#query','blue hAR');assert.equal(await p.locator('.row').count(),1);
 await p.fill('#query','c111');await touch(p,'[data-id=p011] .open');
 await expectEditor(p,'p011',input.attendees[10].notes);
 await p.locator('label.state').tap();const note='\n已說明「入口」, "2" 人\n海邊 🌊\n';
 await p.fill('#notes',note);await p.setViewportSize({width:360,height:345});await p.waitForTimeout(80);
 await screenshot(p,'reduced-height');assert.equal((await focus(p))[0],'notes');
 const hit=await touch(p,'#save',1);await p.setViewportSize({width:360,height:568});await p.waitForTimeout(60);
 data=await saved(p);assert.equal(data.attendees[10].notes,note);assert(data.attendees[10].checkedIn);
 assert.deepEqual(data.undo,{id:'p011',previous:{checkedIn:false,notes:input.attendees[10].notes}});
 await p.reload();assert.deepEqual(await saved(p),data);
 done('ticket + organization query, notes with leading/trailing line, comma, quote and status; reduced-height simulation, first tap Save, reload',hit);
 await touch(p,'#transfer');
 const full='output/'+out+'-handover.json',csvPath='output/'+out+'-filtered.csv';
 const json=JSON.parse(await download(p,'#export',full));assert.deepEqual(json,data);
 const csv=await download(p,'#csv',csvPath);assert(!csv.includes('C103'));assert(csv.includes('C111'));assert(csv.includes('""2""'));
 await upload(p,file('malformed.json','{not json'));await p.waitForSelector('#files .error[role=alert]:not(:empty)');assert.deepEqual(await saved(p),data);
 await upload(p,file('invalid.json',JSON.stringify({...input,attendees:[input.attendees[0],input.attendees[0]]})));
 await p.waitForFunction(()=>document.querySelector('#files .error[role=alert]').textContent.includes('invalid.json'));assert.deepEqual(await saved(p),data);
 await upload(p,'input/samples/evening.json');await p.waitForSelector('#confirm[open]');await p.keyboard.press('Escape');assert.deepEqual(await saved(p),data);
 await p.click('#sample');await p.waitForSelector('#confirm[open]');await p.click('#apply');assert.deepEqual(await saved(p),input);
 done('downloaded 14 records including hidden 13 + 1 CSV, invalid syntax/duplicate IDs, retry cancel, sample replace');
 const original=await fresh(1100,700,before);await upload(original,full,'#import');
 await original.waitForSelector('#rows tr');assert.deepEqual(await saved(original),data);assert.equal(await original.inputValue('#notes'),note);
 await original.click('#undo');assert.deepEqual((await saved(original)).attendees[10],input.attendees[10]);
 const second=await fresh(320,520);await upload(second,full);await second.waitForSelector('.row');assert.deepEqual(await saved(second),data);
 await second.reload();await touch(second,'#undo');await second.click('#apply');assert.deepEqual((await saved(second)).attendees[10],input.attendees[10]);
 await touch(second,'[data-id=p011] .quick');await touch(second,'#transfer');
 const thirdPath='output/'+out+'-handover-next.json',next=JSON.parse(await download(second,'#export',thirdPath));
 const third=await fresh();await upload(third,thirdPath);await third.waitForSelector('.row');assert.deepEqual(await saved(third),next);assert.equal(next.attendees[10].checkedIn,true);
 done('v1 original import and undo; second clean context import/undo/check/save + third clean context import');
 await p.selectOption('#status','waiting');await p.fill('#query','C109');await touch(p,'[data-id=p009] .quick');
 assert.equal(await p.locator('.row').count(),0);assert.equal((await saved(p)).filters.status,'waiting');
 await screenshot(p,'just-hidden');const nextTap=await touch(p,'#undo');await touch(p,'#apply');
 assert.equal(await p.locator('.row').count(),1);assert.equal((await saved(p)).attendees[8].checkedIn,false);assert.equal(await p.inputValue('#query'),'C109');
 done('removed last waiting result -> ordinary undo with no scrolling/reset -> same result',nextTap);
 await p.fill('#query','C102');assert.equal(await p.locator('.row').count(),0);
 await p.tap('#reset');assert.equal(await p.inputValue('#query'),'C102');assert.equal(await p.locator('.row').count(),1);
 await p.fill('#query','not here');await p.tap('#reset');assert.equal(await p.locator('.row').count(),14);
 await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(75);
 const start=await p.evaluate(()=>scrollY);await touch(p,'[data-id=p014] .open');await p.fill('#notes','不應寫入');await touch(p,'#cancel');
 const end=await p.evaluate(()=>scrollY);assert.equal(start,end);assert.equal((await saved(p)).attendees.at(-1).notes,'');
 await touch(p,'[data-id=p014] .quick');assert((await saved(p)).attendees.at(-1).checkedIn);
 done('no-result exits, scrolled cancel then first tap check-in C114',start,end);
 const d=await fresh(1200,760);await upload(d,'input/samples/evening.json');await d.waitForSelector('.row');await d.reload();
 const keys=async(...list)=>{const arr=[];for(const key of list){await d.keyboard.press(key);arr.push((await focus(d)).slice(0,2))}return arr};
 const tab=await keys('Tab','Tab','Tab');assert.equal((await focus(d))[0],'query');
 await d.keyboard.type('c109');const path=await keys('Enter','Enter','Space','Tab');
 assert.equal((await focus(d))[0],'notes');await d.keyboard.insertText('座位 1');
 await d.fill('#query','nothing');assert(!await d.isVisible('#editor'));await d.fill('#query','c109');
 await expectEditor(d,'p009','座位 1');assert(await d.isChecked('#checked'));
 await d.focus('#notes');const path2=await keys('Tab','Tab','Enter');assert.equal((await saved(d)).attendees[8].notes,'座位 1');
 assert.equal((await focus(d))[1],'p009');
 done('desktop keyboard entry & Save, draft kept through filters, focus',tab,path,path2);
 await d.fill('#query','');await d.click('[data-id=p011] .open');await d.fill('#notes','尚未儲存');
 await d.click('#undo');assert.match(await d.innerText('#who'),/C109/);await d.click('#apply');
 await expectEditor(d,'p011','尚未儲存');assert.deepEqual((await saved(d)).attendees[8],input.attendees[8]);
 await d.setViewportSize({width:390,height:578});await d.waitForSelector('#sheet[open]');await expectEditor(d,'p011','尚未儲存');
 await d.setViewportSize({width:1100,height:700});await d.waitForSelector('#detail #editor:visible');await expectEditor(d,'p011','尚未儲存');
 const oldData=await saved(d);
 await d.evaluate(()=>{window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('test','QuotaExceededError')}});
 await d.click('#save');assert(await d.isVisible('#editor .error'));await expectEditor(d,'p011','尚未儲存');assert.deepEqual(await saved(d),oldData);
 await screenshot(d,'failure');await d.click('#transfer');assert.match(await d.innerText('#dirty'),/1/);
 const savedWhileFailed=JSON.parse(await download(d,'#export','output/'+out+'-failure.json'));assert.deepEqual(savedWhileFailed,oldData);
 await d.keyboard.press('Escape');await d.evaluate(()=>Storage.prototype.setItem=window.originalSet);
 await d.click('#save');await d.reload();await expectEditor(d,'p011','尚未儲存');
 done('undo preserves independent draft, resize across breakpoints, rejected storage & export baseline, retry/reload');
 assert.deepEqual(errors,[]);done('no page errors or remote requests');
}finally{fs.writeFileSync('output/'+out+'-observations.json',JSON.stringify({runs,errors},null,2))}
})
