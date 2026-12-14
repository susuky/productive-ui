require('./harness.cjs')(async ({page,assert,catalog})=>{
  const p=await page();
  const key=k=>p.keyboard.press(k);
  const value=()=>p.inputValue('#target');
  const zh=catalog('zh-Hant');
  const first=await value();
  await p.keyboard.type('abc');
  const restored=[await value()];
  for(let i=0;i<3&&await value()!==first;i++){
    await key('Control+z');restored.push(await value());
  }
  console.log('Typed text history',restored);
  assert.equal(await value(),first);
  for(let i=1;i<restored.length;i++)await key('Control+Shift+z');
  assert.equal(await value(),first+'abc');
  await key('Escape');
  assert.equal(await value(),first);
  await key('Control+Enter');await p.keyboard.insertText('新草稿');await key('Control+s');
  await key('Control+Enter');
  const snapshot=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gallery-desk/current-v1')));
  const updated=await snapshot();
  for(let i=0;i<3;i++)await key('Control+z');
  assert.deepEqual(await snapshot(),zh);
  for(let i=0;i<3;i++)await key('Control+Shift+z');
  assert.deepEqual(await snapshot(),updated);
  await key('Control+z');await p.keyboard.insertText('修正');await key('Control+s');
  assert(await p.locator('#redo').isDisabled());
  console.log('Multicharacter native text undo and redo, three saved history steps both ways and branch passed.');
});
