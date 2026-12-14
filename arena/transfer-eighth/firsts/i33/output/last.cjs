const {run}=require('./host.cjs');
const assert=require('assert').strict;
run(async({page,url})=>{
const p=await page(320);
await p.goto(url+'/site/#fixtures/workshop.sqlite');
await p.waitForSelector('#result table');
const cdp=await p.context().newCDPSession(p);
const b=await p.locator('#result').boundingBox();
const y=b.y+50;
for(let x=308;x>=40;x-=24)await cdp.send('Input.dispatchTouchEvent',{type:x===308?'touchStart':'touchMove',touchPoints:[{x,y}]});
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
await p.waitForTimeout(250);
console.log('Edge swipe on wide results',await p.locator('#result').evaluate(el=>[el.scrollLeft,el.scrollWidth,el.clientWidth]));
await p.context().close();
const a=await page(1440);await a.goto(url+'/site/index.html');await a.waitForSelector('#saved:not(:empty)');
await a.locator('[data-action="loadDemo"]').click();await a.waitForSelector('#result table');
console.log('demo from empty workspace',await a.locator('#status').innerText(),await a.locator('#editor').innerText());
assert.match(await a.locator('#result').innerText(),/Diane/);
await a.locator('#editor').focus();await a.keyboard.press('Escape');console.log('escape target',await a.evaluate(()=>document.activeElement.id));
await a.keyboard.press('Tab');console.log('next Tab',await a.evaluate(()=>document.activeElement.id));
await a.keyboard.press('Control+/');console.log('schema',await a.locator('#status').innerText());
await a.context().close();
})
