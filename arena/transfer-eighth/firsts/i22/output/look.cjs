const run = require('./browser.cjs');
run(async ({page:p,width,mobile})=>{
  const snap = name=>p.screenshot({path:'output/'+width+'-'+name+'.png'});
  await snap('desk');
  console.log(await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth])));
  if(mobile) {
    await p.tap('#mode');
    await snap('sheet');
    console.log('sheet overflow', await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth])));
    await p.tap('[data-edit="C-002"]');
    await snap('edit');
  }
});
