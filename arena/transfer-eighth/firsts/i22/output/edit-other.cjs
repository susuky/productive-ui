const run=require('./browser.cjs');
run(async({page:p,width,height,mobile,assert})=>{
  const sel=s=>p.locator(s);
  const press=k=>p.keyboard.press(k);
  const tab=async s=>{
    for (let i=0;i<64;i++){
      if(await sel(s).evaluate(e=>e===document.activeElement)) return;
      await press('Tab');
    }
    throw Error('Could not reach '+s);
  };
  const act=async s=>{
    if(mobile) await sel(s).tap();
    else {await tab(s);await press('Enter')}
  };
  const change=async(s,value)=>{
    if(mobile) await sel(s).tap(); else await tab(s);
    await press('Control+a');
    await p.keyboard.type(value);
  };
  const check=async (id,called)=>{
    assert.equal(await sel('#editCurrent').getAttribute('data-edit'),id);
    assert.equal(await sel('#count').textContent(),called+' / 24 called');
    assert.deepEqual(await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]),[width,height,width]);
  };
  if (mobile) {await act('#go'); await act('#mode')}
  else {
    await p.keyboard.down('g');
    await p.keyboard.down('g');
    await p.keyboard.up('g');
    await press('/');
  }
  await check('C-002',1);
  await change('#query','SND 12.5');
  await act('[data-edit="C-019"]');
  await change('#trigger','Closing morning gates');
  await change('#position','3');
  await act('#editForm [type=submit]');
  await check('C-002',1);
  assert.equal(await sel('#query').inputValue(),'SND 12.5');
  assert.equal(await sel('.preview .badge').textContent(),'SND 12.5');
  assert.equal(await sel('.preview p:first-of-type').textContent(),'Closing morning gates');
  if(mobile) await act('#mode');
  if(mobile) await act('#go'); else await press('g');
  await check('C-019',2);
  assert.equal(await sel('.trigger').textContent(),'Closing morning gates');
  for(let i=0;i<2;i++) {
    if(mobile) await act('#undoButton'); else await press('Control+z');
  }
  await check('C-002',1);
  assert.equal(await sel('.preview .badge').textContent(),'LX 2');
  assert.equal(await sel('.wording p').first().textContent(),'Actor sits');
  console.log(width,'PASS non-current SND 12.5 moved within filtered view, GO, Undo call then Undo edit, prior called cue kept');
  await act('#editCurrent');
  await change('#action','g go goes');
  await check('C-002',1);
  if(mobile) await act('#cancel'); else await press('Escape');
  await check('C-002',1);
  assert.equal(await sel('.action').textContent(),'Play foyer bell once');
  if(!mobile) {
    await press('/');
    await press('Control+a');await press('Backspace');
    await press('Tab');
    await press('f');await press('Enter');
    assert.equal(await sel('#department').inputValue(),'FLY');
    assert.equal(await sel('#rows li').count(),4);
    await check('C-002',1);
  }
  console.log(width,'PASS edit typing & cancellation'+(mobile?'':', key repeat suppressed & department filter'));
});
