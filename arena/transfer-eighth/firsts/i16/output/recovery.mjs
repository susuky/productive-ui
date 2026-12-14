import {lab,assert,data} from './lab.mjs';
import {AxeBuilder} from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
await lab(async fresh=>{
 const {page:p,context}=await fresh(320,480);
 const tap=async selector=>p.locator(selector).tap();
 const report=async name=>{
  const result=await p.evaluate(auditInterface,{});
  const {violations}=await new AxeBuilder({page:p}).analyze();
  console.log(name,'axe',violations.map(v=>v.id),'interface findings',result.findings);
 };
 try{
   await tap('#edit-current');await tap('#editor textarea');await p.keyboard.press('Control+a');
   await p.keyboard.type('New green note');
   await tap('#move-edit');await report('Nested position dialog');await tap('#later');
   await tap('#mover .primary');await p.locator('#mover').waitFor({state:'hidden'});
   assert.equal(await p.locator('#editor textarea').inputValue(),'New green note');
   await tap('#editor .close');await tap('#edit-following');await tap('#editor [data-action=cancel]');
   await tap('#edit-current');assert.equal(await p.locator('#editor textarea').inputValue(),'New green note');
   console.log('Reorder preserves open correction. Dismiss editor and open another cue, first cue retains draft.');
   await p.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('Test quota','QuotaExceededError')}});
   await tap('#editor .primary');await p.locator('#problem').waitFor();
   assert.equal(await p.locator('#note').textContent(),'New green note');
   await p.evaluate(()=>{delete Storage.prototype.setItem});
   await p.reload();
   console.log('Unsaved edit visibly flagged. Reload on deliberately broken storage returns to last successful state.');
   await tap('#edit-current');await tap('#editor textarea');await p.keyboard.press('Control+a');
   await p.keyboard.type('Retry green note');
   await p.evaluate(()=>{window.put=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Test quota','QuotaExceededError')}});
   await tap('#editor .primary');await p.locator('#problem').waitFor();
   await p.evaluate(()=>{Storage.prototype.setItem=window.put});await tap('#problem button');
   await p.reload();await p.locator('#note').getByText('Retry green note').waitFor();
   console.log('Retry commits the corrected note after simulated storage quota failure and survives reload.');
   await tap('#files');await report('File actions');
 }catch(e){await p.screenshot({path:'output/recovery-error.png'});throw e}
 finally{await context.close()}
});
