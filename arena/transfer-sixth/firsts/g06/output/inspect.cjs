const assert=require('node:assert/strict');
require('./harness.cjs')(async({open,fs,base})=>{
 for (const [w,h] of [[1440,900]]) {
  const p=await open(w,h);
  const act=selector=>w<600?p.tap(selector):p.click(selector);
  await p.waitForSelector('.node');
  await act('button[data-view="dot"]');
  await act('#settings');await p.waitForSelector('#ace_settingsmenu');
  const close=await p.locator('.ace_closeButton').boundingBox();
  console.log('settings',close);
  assert.ok(close.width>=24 && close.y>=0 && close.x+close.width<=w);
  await p.selectOption('#-theme','ace/theme/github');
  await act('.ace_closeButton');
  await p.waitForTimeout(250);
  assert.equal(await p.evaluate(()=>GraphvizOnline.editor.getTheme()),'ace/theme/github');
  await act('#toggle-btn');
  await p.waitForTimeout(200);
  const box=await p.locator('[data-node-id="publish"]').boundingBox();
  console.log('box',box,await p.evaluate(b=>[document.elementFromPoint(b.x+b.width-4,b.y+b.height/2)?.outerHTML.slice(0,250),document.querySelector('#review').getBoundingClientRect().toJSON()],box));await p.screenshot({path:'output/edge-desktop.png'});
  if(w<600) await p.touchscreen.tap(box.x+box.width-4,box.y+box.height/2);
  else await p.mouse.click(box.x+box.width-4,box.y+box.height/2);
  assert.equal(await p.inputValue('#nodes'),'publish');
  await p.fill('#note','old note');
  await act('#prev');
  assert.equal(await p.inputValue('#nodes'),'records');
  await act('#next');
  assert.equal(await p.inputValue('#note'),'old note');
  await p.fill('#note','fixed note\nwith 2 lines');
  await act('#share');
  const url=await p.inputValue('#shareurl');
  await act('#copy');
  await p.waitForTimeout(180);
  console.log('copy feedback',await p.innerText('#copied'));
  const q=await open(320,480,url);
  await q.waitForSelector('.node');
  assert.equal(await q.inputValue('#nodes'),'publish');
  assert.equal(await q.inputValue('#note'),'fixed note\nwith 2 lines');
  await q.context().close();await p.context().close();
  console.log('PASS editor theme close, edge tap, previous/next, corrected link '+w);
 }
})
