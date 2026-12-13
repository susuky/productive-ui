const {run,key,sample,assert}=require('./common.cjs');
run(async p=>{
  const shot=name=>p.screenshot({path:'output/'+name+'.jpg',quality:83});
  await shot('start');
  await p.locator('#sample').tap();
  await p.waitForSelector('#rows .row');
  assert.deepEqual(await p.evaluate(k=>JSON.parse(localStorage[k]),key),sample);
  await shot('mobile');
  await p.locator('#resume').tap();
  await shot('edit');
  await p.locator('#closeEditor').tap();
  await p.locator('#files').tap();
  await shot('files');
  await p.locator('#actions [data-close]').tap();
  for(const [width,height] of [[320,568],[360,640],[375,667],[390,844],[430,932],[568,320],[768,1024],[890,700],[1024,728],[1366,850]]) {
    await p.setViewportSize({width,height});
    const results=await p.evaluate(()=>{
      const bounds=s=>document.querySelector(s).getBoundingClientRect();
      const overflow=[...document.querySelectorAll('body,#rows,.row,#scroll,.toolbar,.top,.filters,#history')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.className,e.scrollWidth,e.clientWidth]);
      return {overflow,rows:Math.floor(bounds('#scroll').height/bounds('.row').height),first:bounds('.row').width,check:bounds('.checkin').height};
    });
    console.log(width,JSON.stringify(results));
    if([320,568,1366].includes(width))await shot('size'+width);
  }
}).catch(e=>{console.error(e);process.exitCode=1});

