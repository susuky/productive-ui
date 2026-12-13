const assert=require('node:assert/strict');
require('./lab.cjs')(async({browser,site,fs})=>{
const p=await browser.newPage({viewport:{width:375,height:560},hasTouch:true,isMobile:true});
p.setDefaultTimeout(4000);
const get=()=>p.evaluate(()=>JSON.parse(localStorage['checkin-desk/v1']));
const data=JSON.parse(fs.readFileSync('input/samples/evening.json'));
data.selectedId='p014';data.filters.session='all';
await p.goto(site);await p.setInputFiles('#file',{name:'handover.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
await p.waitForSelector('.row');await p.reload();await p.waitForTimeout(90);
assert.deepEqual(await get(),data);const rect=await p.locator('[data-selected=true]').boundingBox();assert(rect.y>=0&&rect.y+rect.height<=560,JSON.stringify(rect));
console.log('reopened target',rect);
const button=await p.locator('[data-selected=true] .quick').boundingBox();
await p.touchscreen.tap(button.x+button.width/2,button.y+button.height/2);assert((await get()).attendees.at(-1).checkedIn);
await p.touchscreen.tap(button.x+button.width/2,button.y+button.height/2);assert(await p.isVisible('#sheet'));assert(await p.isChecked('#checked'));
await p.tap('#checked');await p.tap('#save');assert.deepEqual((await get()).attendees,data.attendees);
await p.tap('#undo');assert.match(await p.innerText('#who'),/C114/);await p.tap('#apply');assert((await get()).attendees.at(-1).checkedIn);
await p.fill('#query','李佳怡');assert.equal(await p.locator('.row').count(),2);
await p.tap('[data-id=p003] .quick');await p.tap('[data-id=p011] .open');await p.fill('#notes','校正\n一筆');await p.check('#checked');await p.tap('#save');
const next=await get();assert(next.attendees[2].checkedIn);assert(next.attendees[10].checkedIn);
assert.equal(next.attendees[2].notes,'');assert.equal(next.attendees[10].notes,'校正\n一筆');
await p.selectOption('#session','上午');assert(!await p.isVisible('[data-id=p011]'));await p.reload();
await p.tap('#undo');assert.match(await p.innerText('#who'),/C111/);await p.tap('#apply');
const undone=await get();assert.deepEqual(undone.attendees[10],data.attendees[10]);assert.deepEqual(undone.attendees[2],next.attendees[2]);assert.deepEqual(undone.filters,{session:'上午',status:'all',query:'李佳怡'});assert.equal(undone.undo,null);
console.log('scrolled first and second tap, manual correction, same-name C103/C111, undo hidden target after reload OK');
await p.selectOption('#session','all');await p.selectOption('#status','done');
await p.fill('#query','');await p.tap('#transfer');const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#csv')]);await dl.saveAs('output/final-done.csv');fs.writeFileSync('output/final-done.json',JSON.stringify(await get()));
console.log('done CSV saved');
})
