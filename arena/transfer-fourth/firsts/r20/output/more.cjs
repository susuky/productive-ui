const assert=require('node:assert/strict');
const data=require('../input/samples/evening.json');
const stored=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('checkin-desk/v1')));
require('./runner.cjs')(async({open})=>{
 const p=await open(390,590);
 await p.locator('#sample').tap();await p.locator('.row').first().waitFor();
 await p.locator('#session').selectOption('all');
 await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(70);
 const y=await p.evaluate(()=>window.scrollY);
 const target='[data-id="p013"] .open';
 await p.locator(target).tap();await p.locator('#notes').fill('下一班，請通知我。');
 await p.setViewportSize({width:900,height:660});await p.waitForTimeout(100);
 assert.equal(await p.locator('#notes').inputValue(),'下一班，請通知我。');
 await p.setViewportSize({width:390,height:590});await p.waitForTimeout(100);
 assert.equal(await p.locator('#notes').inputValue(),'下一班，請通知我。');
 await p.locator('#save').tap();
 assert.equal((await stored(p)).attendees[12].notes,'下一班，請通知我。');
 console.log('PASS pending editor across breakpoint; after save',await p.evaluate(s=>{
 const el=document.querySelector(s),r=el.getBoundingClientRect();
 return {y:window.scrollY,current:document.activeElement.closest('li')?.dataset.id,visible:el.contains(document.elementFromPoint(r.x+16,r.y+r.height/2))};
 },target),'before',y);
 await p.screenshot({path:'output/scrolled.jpg'});
 await p.locator('#files').tap();const custom=structuredClone(data);
 custom.event='秋季成果展｜志工與社群夥伴交流日';
 custom.attendees[0].session='夜間場';custom.attendees[0].ticket='ZX-1100001234-ABC';
 custom.attendees[0].name='Alexanderssurname Supercalifragilistic';
 custom.attendees[0].organization='海岸公民研究社（會議中心）';
 custom.filters.session='夜間場';custom.selectedId='p001';
 await p.locator('#file').setInputFiles({name:'new.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(custom))});await p.locator('#proceed').tap();
 assert.deepEqual(await stored(p),custom);
 await p.screenshot({path:'output/long.jpg'});
 await p.locator('.quick').tap();
 assert.equal((await stored(p)).attendees[0].checkedIn,true);
 await p.locator('.check').tap();await p.locator('#save').tap();
 assert.equal((await stored(p)).attendees[0].checkedIn,false);
 console.log('PASS dynamic session import, explicit uncheck for previously checked in guest');
 for(const width of [320,369,370,371,390,639,640,641,729,730,731,899,900,901,1060,1061,1366]){
  await p.setViewportSize({width,height:630});await p.reload();
  await p.locator('.row').first().waitFor();
  const result=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
  assert.equal(result[0],result[1]);
 }
 console.log('PASS 17 reloads from 320 to 1366, long guest, event and ticket, no document overflow');
 const contrast=await p.evaluate(()=>{
 const el=document.querySelector('[data-status="all"] span'), css=getComputedStyle(el);
 const luminance=rgb=>rgb.match(/\d+/g).map(x=>x/255).map(x=>x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
 return [css.color,css.backgroundColor,(luminance(css.color)+.05)/(luminance(css.backgroundColor)+.05)];
 });
 assert.ok(contrast[2]>4.5);console.log('PASS independent computed contrast for active count',contrast);
});
