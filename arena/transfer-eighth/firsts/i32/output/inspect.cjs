const fs=require('fs');
const run=process.argv[2]||'first';
const dir='output/'+run;
fs.mkdirSync(dir,{recursive:true});
require('./browser.cjs')(async fresh=>{
 for(const [w,h] of [[1440,900],[390,640],[320,480]]) {
  const p=await fresh(w,h);
  const cmd=async q=>w<500?p.tap(q):p.click(q);
  const snap=async k=>{await p.screenshot({path:dir+'/'+w+'-'+k+'.png'});console.log(w,k,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.activeElement?.id]))};
  await snap('desk');
  await cmd('#newLoan');await p.fill('#find','Jamie'); await snap('member');
  await cmd('[data-id=M-007]');
  await p.fill('#find','drill');await cmd('[data-id=T-002]');await cmd('[data-id=T-003]');
  await snap('tools');
  if(w<500)await cmd('#review');
  await p.fill('#note','Café "A", élève\nUse the 8 mm bit.');
  await snap('review');
  await cmd('#submitLoan');
  await cmd('[data-asset-id=T-002]');await snap('partial');
  await p.context().close();
 }
});
