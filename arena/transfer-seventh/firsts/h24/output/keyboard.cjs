const assert=require('assert/strict');
const {actions}=require('./flows.cjs');
require('./host.cjs')(async open=>{
 const p=await open(1440);
 const {act,log,wait,shot,button,state,pixels,drag}=await actions(p,1440);
 const current=()=>p.evaluate(()=>document.activeElement.id||document.activeElement.outerHTML.slice(0,90));
 const key=async k=>{await p.keyboard.press(k);log('key',k,'focus',await current())};
 async function tabTo(id) {
  for(let i=0;i<9;i++){
   if(await current()===id)return;
   await key('Tab');
  }
  assert.fail('could not tab to '+id);
 }
 try {
  const selecting=p.waitForEvent('filechooser');
  for (let k of ['Tab','ArrowDown','ArrowDown','ArrowRight'])await key(k);
  await key('Enter');const chooser=await selecting;
  await chooser.setFiles('input/fixtures/harbor-draft.json');
  await p.waitForFunction(()=>AppConfig.layers.length===2 && State.action_history_index>=1);
  await wait(120);
  log('notification',await p.locator('.alertify-notifier').evaluate(n=>[n.outerHTML.slice(0,500),n.getBoundingClientRect().toJSON(),getComputedStyle(n).zIndex]));
  const start=await state('Draft');
  const before=await pixels('draft-before');
  await tabTo('proof-access');await key('Space');await shot('draft-pin');
  assert.equal((await p.locator('#proof-access').innerText()).trim(),'Compare');
  await drag('#canvas_minipaint',.17,.14,.8,.85);
  await act('#tools_container .select');await act('.layers_list .item:last-of-type .layer_name');
  await wait(130);
  const selected=await state('Select tool, selected image');
  const after=await pixels('draft-after');
  assert.ok(before!==after);
  await act('#proof-access');await wait();
  assert.equal(await current(),'proof-slider');
  await key('Home');await key('ArrowRight');await key('Shift+ArrowRight');
  assert.equal(await p.locator('#proof-slider').getAttribute('aria-valuenow'),'11');
  await shot('keyboard-edge');
  await key('End');await key('PageDown');await key('ArrowLeft');
  assert.equal(await p.locator('#proof-slider').getAttribute('aria-valuenow'),'215');
  await key('Control+z');await key('Delete');await key('b');
  await key('Shift+Tab');await key('Enter');
  assert.equal(await p.locator('#proof-frame').getAttribute('data-view'),'after');
  await key('Shift+Tab');await key('Space');
  assert.equal(await p.locator('#proof-frame').getAttribute('data-view'),'split');
  await key('Shift+Tab');await key('Enter');
  assert.equal(await p.locator('#proof-frame').getAttribute('data-view'),'before');
  await key('Shift+Tab');
  assert.equal(await current(),'export-split');
  const [dl]=await Promise.all([p.waitForEvent('download'),key('Enter')]);
  await dl.saveAs(require('./flows.cjs').out+'/1440-keyboard-client.png');
  await key('Escape'); await wait();
  assert.equal(await current(),'proof-access');
  assert.deepEqual(await state('restored'),selected);
  assert.ok(await pixels(null)===after);
  await key('Enter');await wait();
  assert.equal(await p.locator('#proof-slider').getAttribute('aria-valuenow'),'215');
  await key('Tab');await key('Space');await wait();
  assert.equal(await p.locator('#replace-proof').isVisible(),true);
  await key('Escape');await wait();
  assert.equal(await p.locator('#proof').isVisible(),true);
  await key('Escape');await wait();
  await key('Control+z');await wait();await state('Native Ctrl+Z');
  await key('Control+y');await wait();assert.deepEqual(await state('Native Ctrl+Y'),selected);
  await shot('draft-restored');
  log('KEYBOARD PASS');
 }catch(err){
   console.error(err.message.slice(0,700),err.stack.split('\n').slice(-5));
   await shot('keyboard-failure');process.exitCode=1;
 } finally {await p.context().close()}
});
