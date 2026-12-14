const run = require('./runner.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const data=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')));
const sample=require('../input/session.json');
run(async page=>{
 const p=await page(320,480),cs=await p.context().newCDPSession(p);
 await p.tap('#find');await p.keyboard.insertText('east');
 assert.equal(await p.locator('article').count(),1);
 await p.tap('article .choose');await p.waitForTimeout(60);
 let box=await p.locator('#move').boundingBox();
 const move=(type,dx)=>cs.send('Input.dispatchTouchEvent',{type,touchPoints: dx===null?[]:[{id:1,x:box.x+box.width/2+dx,y:box.y+box.height/2}]});
 await move('touchStart',0);await move('touchMove',8);await move('touchMove',24);await move('touchEnd',null);
 const edited=await data(p);assert.equal(edited.history.length,1);assert.equal(edited.history[0].id,'R03');console.log('Touch move R03 after filtering',edited.regions[2]);
 await p.screenshot({path:'output/phone-filtered.png'});
 const [d]=await Promise.all([p.waitForEvent('download'),p.tap('#save')]);await d.saveAs('output/phone.json');assert.deepEqual(JSON.parse(fs.readFileSync('output/phone.json')),edited);
 const [csv]=await Promise.all([p.waitForEvent('download'),p.tap('#csv')]);await csv.saveAs('output/phone.csv');
 const fresh=await page(390,640);
 const [f]=await Promise.all([fresh.waitForEvent('filechooser'),fresh.tap('#open')]);await f.setFiles('output/phone.json');
 await fresh.waitForFunction(()=>document.querySelector('#status').textContent.includes('Opened'));assert.deepEqual(await data(fresh),edited);
 assert.equal(await fresh.locator('#move span').textContent(),'R03');
 await fresh.tap('#undo');assert.deepEqual(await data(fresh),sample);
 console.log('Filtered 320 touch JSON/CSV, clean 390 touch file reopen and undo passed');
 await fresh.tap('.marker[data-id=R05]');await fresh.tap('#edit-selected');
 await fresh.tap('#end');await fresh.keyboard.press('Control+a');await fresh.keyboard.insertText('20000');await fresh.tap('button[type=submit]');
 assert.equal((await data(fresh)).regions.at(-1).endMs,20000);
 await fresh.tap('#preview');await fresh.waitForFunction(()=>!document.querySelector('audio').paused);await fresh.waitForFunction(()=>document.querySelector('audio').paused);
 assert.equal(await fresh.locator('audio').evaluate(a=>a.currentTime),20);
 console.log('End at 20000, preview to end of file passed');
 const q=await page();await q.click('.marker[data-id=R03]');
 async function mouseShift(dx){
  const b=await q.locator('#move').boundingBox();const x=b.x+b.width/2,y=b.y+b.height/2;
  await q.mouse.move(x,y); await q.mouse.down();await q.mouse.move(x+dx,y,{steps:12});await q.mouse.up()
 }
 await mouseShift(-650);let r=(await data(q)).regions[2];assert.deepEqual([r.startMs,r.endMs],[0,1300]);await mouseShift(1195);r=(await data(q)).regions[2];assert.deepEqual([r.startMs,r.endMs],[18700,20000]);
 console.log('Clamps whole-interval moves to both recording ends, preserving 1300 ms');
 for(let i=0;i<5;i++)await q.locator('.delete').first().click();assert.equal((await data(q)).regions.length,0);assert.ok(await q.locator('#preview').isDisabled());await q.click('#undo');assert.equal((await data(q)).regions[0].id,'R05');
 await q.click('#add');await q.fill('#label','Uncommitted');await q.fill('#note','Reading a new note');await q.click('#keep');await q.reload();await q.click('#add');assert.equal(await q.inputValue('#label'),'Uncommitted');await q.click('#cancel');
 console.log('Empty session, undo, add draft, reload, cancel passed');
})
