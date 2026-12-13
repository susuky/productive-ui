const run=require('./browser.cjs'),fs=require('fs'),assert=require('node:assert/strict');
const sample=JSON.parse(fs.readFileSync('input/sample.json'));
async function file(p,selector,name) {
 const d=p.waitForEvent('download');
 await p.click(selector);
 const dl=await d;
 await dl.saveAs('output/'+name);
 return fs.readFileSync('output/'+name,'utf8');
}
async function transfer(p,name) {
 await p.click('summary');
 return JSON.parse(await file(p,'#export',name+'.json'));
}
run(async(open,url)=>{
 const t=await open(390,720);
 await t.tap('#list button:nth-child(2)');
 await t.fill('input[name=x]','102');await t.locator('#text').focus();assert.equal(await t.textContent('#status'),'Ready');
 await t.fill('input[name=x]','101.95');await t.locator('#text').focus();
 assert.match(await t.textContent('#warning'),/Overlaps #1/);
 await t.screenshot({path:'output/overlap.png'});
 await t.tap('#status'); assert.equal(await t.inputValue('#date'),'2027-03-20');
 await t.tap('#undo');assert.equal(await t.inputValue('input[name=x]'),'102');
 await t.waitForTimeout(350);console.log(await t.locator('#undo').getAttribute('title'));await t.tap('#undo');await t.waitForTimeout(100);assert.equal(await t.inputValue('input[name=x]'),'108');
 await t.fill('input[name=width]','0');await t.locator('#date').focus();assert.equal(await t.inputValue('input[name=width]'),'90');
 await t.fill('input[name=x]','-6');await t.locator('#date').focus();
 assert.match(await t.textContent('#warning'),/Outside/);await t.tap('#undo');
 console.log('PASS safe area, edge contact, fractional overlap, warning selection, undo returns target, invalid size');
 const cdp=await t.context().newCDPSession(t);
 t.on('console',msg=>console.log(msg.text()));
 await t.evaluate(()=>['click','pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'].forEach(evt=>document.addEventListener(evt,e=>console.log(e.type,e.target.tagName,e.target.closest('[data-id]')?.dataset.id,e.clientX,e.clientY,document.querySelector('input[name=x]').value),true)));
 const box=await t.locator('#paper').boundingBox();
 const x=box.x+box.width*.75,y=box.y+box.width*.17;
 console.log(box,x,y,await t.evaluate(([x,y])=>document.elementFromPoint(x,y)?.outerHTML.slice(0,220),[x,y]));
 for(const [type,dx] of [['touchStart',0],['touchMove',8],['touchMove',23],['touchEnd',23]])await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx,y,id:1}]});
 const x2=+await t.inputValue('input[name=x]');console.log('after',x2);assert.ok(x2>108);
 await t.waitForTimeout(350);console.log(await t.locator('#undo').getAttribute('title'));await t.tap('#undo');await t.waitForTimeout(100);assert.equal(await t.inputValue('input[name=x]'),'108');
 await t.locator('#paper').focus();await t.keyboard.press('Shift+ArrowLeft');assert.equal(await t.inputValue('input[name=x]'),'107.9');
 await t.keyboard.press('Control+z');assert.equal(await t.inputValue('input[name=x]'),'108');
 await t.keyboard.press('Control+Shift+z');assert.equal(await t.inputValue('input[name=x]'),'107.9');
 await t.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('full')}});
 await t.tap('#save');assert.match(await t.textContent('#toast'),/Export JSON/);
 assert.equal((await transfer(t,'recovery')).pages[0].stickers[1].x,107.9);
 console.log('PASS touchscreen drag/undo, keyboard movement undo/redo, storage refusal and JSON recovery');
})
