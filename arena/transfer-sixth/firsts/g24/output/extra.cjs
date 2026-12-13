const assert=require('node:assert/strict'), fs=require('fs');
require('./serve.cjs')(async(make,url)=>{
 const p=await make(1440);await p.goto(url);await p.locator('g.node').first().waitFor();
 const el=s=>p.locator(s),pause=ms=>p.waitForTimeout(ms);
 const before=await el('[data-node-id=check_east]').boundingBox();
 await p.mouse.move(1100,200);await p.mouse.down();await p.mouse.move(1150,236,{steps:7});await p.mouse.up();await pause(130);
 const after=await el('[data-node-id=check_east]').boundingBox();console.log('pan delta',after.x-before.x,after.y-before.y);assert(after.x-before.x>30);
 await el('#dot').click();await el('#split').click();await pause(120);let restored=await el('[data-node-id=check_east]').boundingBox();console.log('pan restored',restored.x-after.x,restored.y-after.y);
 await el('#fit').click();await pause(100);
 await p.keyboard.press('Tab');
 await el('#find').click();let input=el('.ace_search_field').first();await input.fill('publish');await input.press('Enter');console.log('native find',await p.evaluate(()=>GraphvizOnline.editor.getSelectedText()));await input.press('Escape');
 await el('#settings').click();await el('#ace_settingsmenu').waitFor();await p.screenshot({path:'output/desktop-settings.png'});await el('.ace_closeButton').click();await el('#ace_settingsmenu').waitFor({state:'hidden'});
 await el('#note').fill('Saved before redraw');
 for(const e of await el('#engine option').allInnerTexts()){
   await el('#engine select').selectOption(e);await pause(130);console.log('engine',e,await el('g.node').count(),(await el('#error').isVisible())?await el('#error').innerText():await el('#note').inputValue());
 }
 await el('#engine select').selectOption('dot');await pause(200);
 await p.evaluate(()=>{window.saveAPI=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('full')}});
 await el('#note').fill('test storage error');assert((await el('#saved').textContent()).includes('failed'));await p.screenshot({path:'output/save-failure.png'});
 await p.evaluate(()=>Storage.prototype.setItem=window.saveAPI);await el('#note').fill('recovered');assert.equal(await el('#saved').textContent(),'Saved locally');
 await p.reload();await el('g.node').first().waitFor();assert.equal(await el('#note').inputValue(),'recovered');console.log('local write failure + retry OK');
 await el('#share').click();await el('#copy').click();await pause(100);console.log('clipboard status',await el('#copied').textContent());await p.keyboard.press('Escape');
 const mob=await make(320);await mob.goto(url);await mob.locator('g.node').first().waitFor();await mob.locator('#dot').tap();await mob.locator('#settings').tap();await mob.locator('#ace_settingsmenu').waitFor();await mob.screenshot({path:'output/phone-settings.png'});await mob.locator('.ace_closeButton').tap();await mob.locator('#ace_settingsmenu').waitFor({state:'hidden'});console.log('mobile settings tap close OK');
});
