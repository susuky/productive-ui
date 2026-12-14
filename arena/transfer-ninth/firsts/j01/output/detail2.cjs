require('./run.cjs')(async({page:p,width,phone,act,assert,fs})=>{
 const snap=async tag=>{};
 const val=s=>p.locator(s).inputValue();
 const op=a=>'[data-do="'+a+'"]';
 if(width===1440) await snap('home');
 if(width===320) await snap('home');
 if(phone){
  await act('[data-section=stock]');
  if(width===320)await snap('stock');
  await act('[data-section=setup]');
  if(width===390)await snap('setup');
  await act('[data-section=stripes]');
 }
 await act(op('add'));
 if(width===320)await snap('add');
 await act(op('close'));
 await act('#plans');
 if(width===390)await snap('plans');
 const fc=p.waitForEvent('filechooser');
 await act('#content '+op('import')); const chooser=await fc;
 await chooser.setFiles('site/data/dusk.json');
 await p.waitForFunction(()=>document.querySelector('#name').value==='Dusk');
 console.log('Real import picker pass',width);
 await act(op('sheet'));
 if(width===320) await snap('sheet');
 await act(op('close'));
 if(phone)await act('.mobile '+op('single'));
 else await act('.desk '+op('single'));
 assert.match(await p.locator('#cloth').getAttribute('aria-label'),/^One repeat/);
 assert.match(await p.locator('#ticks').innerText(),/10.8 cm/);
 if(width===390)await snap('repeat');
 const h=p.locator('.handle').first();
 await h.scrollIntoViewIfNeeded();
 const box=await h.boundingBox();
 const x=box.x+8,y=box.y+14;
 if(phone){
  const cdp=await p.context().newCDPSession(p);
  const touch=(type,delta)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:y+delta}]});
  await touch('touchStart',0);
  for(let k=1;k<=8;k++)await touch('touchMove',k*7);
  await touch('touchEnd',0);
 }else{
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y+62,{steps:7});await p.mouse.up();
 }
 assert.equal(await val('#ends0'),'15');
 assert.equal(await val('#ends1'),'9');
 assert.ok(!await p.locator('dialog').isVisible());
 await p.waitForTimeout(300); await act('#undo'); await p.waitForFunction(()=>document.querySelector('#ends0').value==='9');assert.equal(await val('#ends0'),'9');
 console.log('Drag and undo, preview scale pass',width);
 await act('[data-section=setup]');
 await p.locator('#clothCm').fill('100');await p.locator('#takeUpPct').fill('10');await p.locator('#loomCm').fill('0');
 assert.equal(await p.locator('#length').innerText(),'110 cm');
 await act('[data-section=stripes]');
 const start=await val('#ends0');
 await p.locator('#ends0').selectText();
 await p.keyboard.type('2.5'); await p.keyboard.press('Enter');
 const finish=await val('#ends0');
 console.log('Typed invalid decimal after replacing '+start+' yielded '+finish);
 assert.equal(finish,start);
});
