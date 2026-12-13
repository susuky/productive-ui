const assert=require('node:assert/strict');
require('./browser.cjs')(async open=>{
const p=await open(320,568);await p.tap('#zoom');
const cdp=await p.context().newCDPSession(p);
const box=await p.locator('#paper').boundingBox(),x=box.x+box.width*.5,y=box.y+box.width*.62;
for(const [type,dy] of [['touchStart',0],['touchMove',-30],['touchMove',-65],['touchEnd',-65]])await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:y+dy,id:2}]});
const scroll=await p.locator('.board').evaluate(b=>b.scrollTop);
console.log('Scroll top',scroll);assert(scroll>40);
await p.locator('#list button').last().click();assert.equal(await p.inputValue('#text'),'Print workshop');
await p.tap('#zoom');await p.tap('#right');await p.tap('#undo');
assert.equal(await p.inputValue('input[name=rotation]'),'0');
console.log('PASS touch pan, last sticker selection, fit, rotate and undo');
});
