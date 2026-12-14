const assert=require('node:assert/strict');
require('./runtime.cjs')(async({create,errors,blocked,seed,sizes,here})=>{
  const p=await create(1440,900);
  const key=k=>p.keyboard.press(k);
  const isFocused=selector=>p.evaluate(s=>document.activeElement.matches(s),selector);
  const navigate=async(selector,backward=false)=>{
    let presses=0;
    while(!await isFocused(selector)&&presses<60){await key(backward?'Shift+Tab':'Tab');presses++}
    assert.ok(await isFocused(selector),'Keyboard reach '+selector);
  };
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cue-desk:'+new URL('.',location.href).pathname)));
  const shot=async name=>p.screenshot({path:here(name+'.png')});
  await shot('desktop-start');
  await navigate('#go');
  await key('Space');
  assert.equal((await state()).nextCueId,'C-002');
  await navigate('#undo',true);
  await key('Enter');
  assert.deepEqual(await state(),seed);
  await key('/');
  await p.keyboard.type('C-018');
  await navigate('.setNext');
  await key('Enter');
  assert.equal((await state()).nextCueId,'C-018');
  await navigate('#liveCue .edit',true);
  await key('Enter');
  await navigate('#trigger');
  await key('Control+a'); await p.keyboard.type('G major');
  await key('Tab');assert.ok(await isFocused('#action'));
  await key('Control+a'); await p.keyboard.type('Go to blue');
  await key('Tab');assert.ok(await isFocused('#note'));
  await key('Control+a');await p.keyboard.type('First line');await key('Enter');await p.keyboard.type('Second go');
  await key('Tab');assert.ok(await isFocused('#position'));
  await key('ArrowUp');
  await navigate('button[type=submit]');
  await key('Enter');
  const edited=await state();
  assert.equal(edited.cues[16].id,'C-018');
  assert.equal(edited.cues[16].trigger,'G major');
  assert.equal(edited.cues[16].action,'Go to blue');
  assert.equal(edited.cues[16].note,'First line\nSecond go');
  assert.equal(edited.nextCueId,'C-018');
  assert.deepEqual(edited.calledCueIds,[]);
  await key('g');
  assert.equal((await state()).nextCueId,'C-017');
  await key('/');
  await key('Escape');
  await navigate('#undo',true);
  for(let i=0;i<3;i++)await key('Enter');
  assert.deepEqual(await state(),seed);
  console.log('Keyboard-only Tab/Shift+Tab, Space GO, Enter Undo, / ID search, set next, edit all 3 fields, move up one slot, save, G cross hidden cue, Escape, undo until initial state');
  let offsets=[],overflows=[];
  for(const cue of seed.cues){
    assert.equal((await state()).nextCueId,cue.id);
    const info=await p.evaluate(()=>({
      y:document.getElementById('go').getBoundingClientRect().top,
      bad:Array.from(document.querySelectorAll('#caller,#caller *')).filter(n=>n.clientWidth&&(n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1)).map(n=>n.className||n.id)
    }));
    offsets.push(Math.round(info.y));
    if(info.bad.length)overflows.push([cue.id,info.bad]);
    await key('g');
  }
  console.log('Desktop 24 sequential calls, GO Y positions',Array.from(new Set(offsets)),'overflow',overflows);
  assert.deepEqual((await state()).calledCueIds,seed.cues.map(c=>c.id));
  for(const size of sizes.slice(1)){
    const m=await create(...size);
    await m.locator('#switch').tap();
    await m.waitForTimeout(180);
    const bad=await m.evaluate(()=>Array.from(document.querySelectorAll('#sheet,#sheet *')).filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1).map(n=>n.id||n.className));
    console.log('Phone sheet horizontal overflow',size,bad);
    await m.screenshot({path:here('sheet-'+size[0]+'.png')});
    await m.locator('#query').tap();
    await m.keyboard.type('C-020');
    await m.locator('[data-choose="C-020"]').tap();
    assert.equal(await m.locator('.note').textContent(),'待全暗再降下。');
    await m.locator('#go').tap();
    assert.equal(await m.locator('.current .id').textContent(),'C-021');
    await m.locator('#switch').tap();
    await m.locator('#locateNext').tap();
    assert.equal(await m.locator('.cueRow[aria-current]').getAttribute('data-id'),'C-021');
    assert.ok(await m.locator('.cueRow[aria-current]').evaluate(n=>n.getBoundingClientRect().bottom<=innerHeight));
    console.log('Chinese note, cue across scenes and Find next out of hidden results pass');
    await m.context().close();
  }
  assert.deepEqual(errors,[]);assert.deepEqual(blocked,[]);
});
