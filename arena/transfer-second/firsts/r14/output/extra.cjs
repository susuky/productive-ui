const assert=require('node:assert/strict');
require('./runner.cjs')(async (browser,url)=>{
 const p=await browser.newPage({viewport:{width:1280,height:780}});p.setDefaultTimeout(2400);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url+'?presentation=editable,hide-options,show-download');
 await p.waitForSelector('g.node');assert(await p.isVisible('#download'));assert(!await p.isVisible('#engine'));assert(await p.isVisible('#toggle-btn'));await p.click('#toggle-btn');
 await p.locator('#editor').click();await p.keyboard.press('Control+a');await p.keyboard.insertText('digraph T { "Step 1" -> "Step 2" -> X; "Step 2" -> "Step 1"; X->X }');await p.waitForSelector('[data-node-id="Step 2"]');await p.keyboard.press('Control+z');await p.waitForSelector('[data-node-id="review_access"]');
 console.log('presentation + editor typing and Undo passed');
 await p.goto(url+'?raw='+encodeURIComponent('digraph T { "Step 1" -> "Step 2" -> X; "Step 2" -> "Step 1"; X->X }'));
 await p.waitForSelector('[data-node-id="Step 2"]');await p.locator('[data-node-id="Step 2"]').focus();await p.keyboard.press('Enter');
 assert.equal(await p.locator('.node.active').count(),1);assert.equal(await p.locator('.node.loop').count(),1);
 await p.keyboard.press('Escape');await p.keyboard.press('/');await p.fill('#query','Step 1');await p.keyboard.press('Enter');assert.match(await p.innerText('#identity'),/Step 1/);
 console.log('raw query, quoted names, keyboard navigation passed');
 await p.click('#clear');
 for(const engine of ['circo','fdp','neato','sfdp','twopi','osage','patchwork','dot']){
  await p.selectOption('#engine select',engine);await p.waitForTimeout(180);
  assert.equal(await p.locator('.node').count(),3);assert(!await p.isVisible('#error'),engine);
 }
 console.log('eight engines passed');
 const m=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:320,height:640}});m.setDefaultTimeout(2400);
 m.on('pageerror',e=>errors.push(e.message));
 await m.goto(url);await m.waitForSelector('g.node');await m.tap('[data-node-id="review_access"]');
 await m.fill('#note','saved at 320px');await m.tap('#save');
 await m.tap('#tools');await m.screenshot({path:'output/narrow-layout.png'});
 console.log('mobile bounds',await m.evaluate(()=>['header','#writing','#options','#inspector','#relations'].map(q=>{let el=document.querySelector(q);return [q,el.clientWidth,el.scrollWidth]})));
 await m.selectOption('#format select','png');await m.waitForSelector('#review img');
 const [f]=await Promise.all([m.waitForEvent('download'),m.tap('#download')]);assert.equal(await f.failure(),null);
 await m.tap('#to-svg');await m.waitForSelector('[data-node-id="review_access"]');
 await m.tap('#toggle-btn');await m.locator('#editor').tap();await m.keyboard.press('Control+a');await m.keyboard.insertText('digraph M { foo->bar }');await m.waitForSelector('[data-node-id="foo"]');await m.tap('#toggle-btn');
 assert.equal(await m.innerText('#note-count'),'1');
 console.log('320px phone note, PNG download, return to SVG and DOT edit passed');
 assert.deepEqual(errors,[]);console.log('OK');
});
