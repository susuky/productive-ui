const fs=require('fs'),assert=require('node:assert/strict');
const dir='output/'+process.argv[2];fs.mkdirSync(dir,{recursive:true});
require('./browser.cjs')(async fresh=>{
 for(const [w,h] of [[320,480],[390,640],[1440,900]]) {
  const p=await fresh(w,h); p.setDefaultTimeout(5000);
  const cmd=q=>w<500?p.tap(q):p.click(q);
  const shot=async k=>{
   await p.waitForTimeout(300);
   const measured=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]);
   assert.deepEqual(measured,[w,h,w]);
   await p.screenshot({path:dir+'/'+w+'-'+k+'.png'});
   console.log(w,k,measured)
  };
  await shot('desk');
  await cmd('#newLoan');await p.fill('#find','Jamie');
  await cmd('[data-id=M-001]');await p.fill('#find','drill');await cmd('[data-id=T-002]');
  await cmd('#member');await p.fill('#find','Jamie');
  if(w===320)await shot('change');
  await cmd('[data-id=M-007]');
  assert.equal(await p.locator('#find').inputValue(),'drill');
  assert.equal(await p.getAttribute('[data-id=T-002]','aria-pressed'),'true');
  await cmd('[data-id=T-003]');await shot('tools');
  if(w<500)await cmd('#review');
  await p.fill('#note','Café workshop, “Équipe A”\nReturn both cases.');await p.fill('#due','2026-12-23');
  await shot('review');await cmd('#submitLoan');await cmd('[data-asset-id=T-002]');
  await shot('partial');
  await p.reload();assert.equal(await p.locator('#undoTarget').innerText(),'T-002');
  if(w===320)await shot('reopened');
  await p.context().close();
 }
});
