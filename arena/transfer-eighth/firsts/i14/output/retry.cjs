require('./rig.cjs')(async({screen,assert})=>{
const p=await screen(320);
const tap=(s)=>p.locator(s).tap();
const edge=async(s,right)=>{const b=await p.locator(s).boundingBox();const x=b.x+(right?b.width-3:3),y=b.y+b.height/2;
  assert(x>0&&x<320&&y>0&&y<480);await p.touchscreen.tap(x,y)};
await edge('#newLoan',false);await p.type('M-005');await tap('.option');await p.type('T-002');await tap('.option');
await edge('#review',true);await tap('#basket .remove');
assert.equal(await p.locator('#basket .item').count(),0);assert.ok(await p.locator('#submitLoan').isDisabled());assert.equal(await p.data(),null);
await tap('#asset');await p.type('T-002');await tap('.option');await p.type('T-003');await tap('.option');await edge('#review',false);
await p.locator('#note').fill('Café tools');await p.evaluate(()=>{
const write=Storage.prototype.setItem;
Storage.prototype.setItem=function(){ Storage.prototype.setItem=write; throw new DOMException('Deliberate write failure','QuotaExceededError') }
});
await edge('#submitLoan',false);await p.locator('#problem').waitFor();assert.equal(await p.data(),null);await p.waitForTimeout(220);await p.shot('write-error');
assert.equal(await p.locator('#note').inputValue(),'Café tools');assert.equal(await p.locator('#basket .item').count(),2);
await edge('#submitLoan',true);await p.locator('#editor').waitFor({state:'hidden'});await p.reload();assert.equal((await p.data()).loans.length,9);assert.equal((await p.data()).loans[0].note,'Café tools');
await edge('tr[data-loan="L-009"] .item:first-child .return',false);await p.waitForTimeout(260);assert.equal((await p.data()).loans[0].items[0].returnedOn,'2026-12-14');await p.shot('accepted-phone');
await edge('#undo',true);await p.waitForTimeout(120);assert.equal((await p.data()).loans[0].items[0].returnedOn,null);
await edge('#newLoan',true);await p.type('M-002');await tap('.option');await p.type('T-002');assert.equal(await p.locator('.option').isDisabled(),true);
console.log('PASS edge taps, empty basket, failed storage write and retry once, item Undo and next member');
}).catch(e=>{console.error(e);process.exitCode=1})
