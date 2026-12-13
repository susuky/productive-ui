const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const results=[];
function ok(msg){results.push(msg);console.log(msg)}
require('./server.cjs')('site',async url=>{
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu']});
try {
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  p.setDefaultTimeout(2500);
  await p.goto(url);await p.waitForSelector('#paper [data-id]');await p.tap('[data-id="studio-21"]');
  let initialY=(await p.locator('[data-dx="-1"]').boundingBox()).y;
  await p.locator('input[name=x]').fill('99');await p.keyboard.press('Enter');
  assert.equal(initialY,(await p.locator('[data-dx="-1"]').boundingBox()).y);
  await p.tap('[data-dx="1"]');await p.tap('[data-dx="1"]');await p.tap('[data-dx="1"]');
  assert.equal(await p.inputValue('input[name=x]'),'102');assert.equal(await p.textContent('#warning'),'');
  assert.equal(initialY,(await p.locator('[data-dx="-1"]').boundingBox()).y);
  ok('Mobile nudge targets stayed in place while correcting an overlap, from X 99 to 102 mm.');
  await p.tap('#text');await p.setViewportSize({width:390,height:456});await p.waitForTimeout(100);
  await p.fill('#text','');await p.keyboard.type('Sunrise');
  const focus=await p.locator('#text').boundingBox();assert(focus.y>=0 && focus.y+focus.height<=456);
  await p.screenshot({path:'output/short-focus.png'});
  await p.keyboard.press('Enter');await p.setViewportSize({width:390,height:844});
  await p.tap('#undo');assert.equal(await p.inputValue('#text'),'Studio pass');
  await p.tap('#date');await p.fill('#date','');await p.keyboard.press('Enter');
  assert.equal(await p.locator('[data-id="studio-21"] text').count(),1);
  await p.tap('#undo');assert.equal(await p.inputValue('#date'),'2027-03-21');
  await p.fill('[name=width]','0');await p.keyboard.press('Enter');assert.equal(await p.inputValue('[name=width]'),'90');
  ok('Mobile text field stayed visible at 390 × 456. One undo reversed a typing session. Empty date removed only the date. Invalid width restored on blur.');
  const q=await browser.newPage({viewport:{width:1280,height:720}});await q.goto(url);await q.waitForSelector('#paper [data-id]');
  await q.evaluate(()=>{for(let i=0;i<82;i++)document.querySelector('[data-dy="1"]').click();for(let i=0;i<80;i++)document.querySelector('#undo').click()});
  assert.equal(await q.inputValue('input[name=y]'),'14');assert(await q.isDisabled('#undo'));
  ok('80-step undo limit retained. After 82 one-millimetre moves, 80 undos left the first two moves in place.');
  await q.click('#list button:nth-child(3)');await q.keyboard.press('ArrowDown');assert.equal(await q.inputValue('[name=y]'),'70');await q.keyboard.press('Control+z');
  const host=await q.locator('[data-id="host"]').boundingBox();
  const paper=await q.locator('#paper').boundingBox();
  const cx=host.x+host.width/2,cy=host.y+host.height/2;
  await q.mouse.move(cx,cy);await q.mouse.down();await q.mouse.move(cx+paper.width/21,cy,{steps:5});await q.mouse.up();
  assert.equal(await q.inputValue('[name=x]'),'22');await q.keyboard.press('Control+z');assert.equal(await q.inputValue('[name=x]'),'12');
  ok('Desktop keyboard move and 10 mm mouse drag were individually reversible.');
}finally{await browser.close();fs.writeFileSync('output/extra-checks.json',JSON.stringify(results,null,2))}
}).catch(e=>{console.error(e);process.exitCode=1});
