const assert=require('node:assert/strict');
const sample=require('../input/samples/round.json');
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('venue-round:/sub/path/')).round);
require('./run.cjs')(async start=>{
 const p=await start(1280,720);
 await p.locator('.point-pin').nth(3).focus();
 await p.keyboard.press('Enter');
 assert.equal(await p.inputValue('#note'),sample.points[3].note);
 await p.keyboard.press('Escape');
 assert.equal(await p.isVisible('#overview'),true);
 console.log('PASS keyboard marker Enter and return with Escape');
 const d=structuredClone(sample);
 d.points[0].id=0;
 d.points[0].name='<b>西入口</b>';
 d.points[0].note='前後空白   \r\n第二行 🌊';
 for(const pt of d.points){ pt.x=450.00001;pt.y=300.00009; }
 d.view={center:[300,450],zoom:1.25,layer:'分區圖'};
 await p.setInputFiles('#file',{name:'numeric.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(d))});
 await p.click('#yes');
 assert.deepEqual(await state(p),d);
 for(let i=0;i<d.points.length;i++){
   await p.locator('.point-pin').nth(i).click();
   assert.equal(await p.inputValue('#name'),d.points[i].name);
   await p.click('#back');
 }
 await p.locator('.open-row').first().click();
 await p.fill('#x','900.01');
 await p.click('#save');
 assert.equal(await p.isVisible('#detail'),true);
 assert.equal(await p.innerText('#save-state'),'變更尚未儲存');
 await p.fill('#x','899.98765');
 await p.click('#save');
 assert.equal((await state(p)).points[0].note,d.points[0].note);
 assert.equal((await state(p)).points[0].x,899.98765);
 await p.locator('.open-row').first().click();await p.click('#delete');
 await p.locator('.open-row').nth(1).click();await p.click('#delete');
 await p.locator('.toggle').last().click();
 await p.click('#undo');await p.click('#undo');
 const restored=(await state(p)).points;
 assert.deepEqual(restored.map(b=>b.id),d.points.map(b=>b.id));
 assert.equal(restored.at(-1).done,false);
 console.log('PASS numeric IDs, literal text and CRLF, 6 exact overlaps, invalid X, two deletes and undo with neighbor edit');
 const m=await start(375,667,true);
 await m.locator('.point-pin').last().tap();
 await m.waitForTimeout(400);
 const rect=await m.locator('.point-pin').last().boundingBox();
 const map=await m.locator('#map').boundingBox();
 console.log('height',map.height,'stage y',rect.y-map.y);
 assert.ok(rect.y>=map.y);
 await m.tap('#back');
 await m.waitForTimeout(400);
 await m.tap('#start');await m.tap('#yes');
 assert.deepEqual((await state(m)).points,[]);
 await m.tap('#new');await m.tap('#cancel-place');
 assert.equal(await m.isVisible('#place-instruction'),false);
 console.log('PASS stage visible in compact editor, blank start, cancel placing');
 for(const [w,h] of [[320,568],[375,667],[430,932],[768,1024],[844,390],[1024,768],[1280,720],[1440,900]]){
   await p.setViewportSize({width:w,height:h});await p.waitForTimeout(220);
   const info=await p.evaluate(()=>({width:document.documentElement.scrollWidth, height:document.documentElement.scrollHeight, aside:document.querySelector('aside').getBoundingClientRect().width}));
   assert.equal(info.width,w);
   assert.equal(info.height,h);
   console.log('PASS viewport',w,h,info.aside);
 }
});
