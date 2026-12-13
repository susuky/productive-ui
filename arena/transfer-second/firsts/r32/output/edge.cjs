const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({headless:true});
 try{
  const p=await b.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true});
  p.setDefaultTimeout(2500);
  await p.goto('file://'+process.cwd()+'/site/index.html');
  const edit=async (id,time)=>{
   await p.tap('.row .seedtime[data-id="'+id+'"]');await p.fill('#clock',time);await p.tap('#timeForm .primary');
  };
  await edit('E50-S001','00:30.90');
  await p.tap('#seed');await p.tap('#doSeed');
  assert.equal(await p.getAttribute('.row[data-heat="2"][data-lane="3"] .person','data-id'),'E50-S001');
  assert.equal(await p.getAttribute('.row[data-heat="2"][data-lane="4"] .person','data-id'),'E50-S004');
  console.log('PASS tie by entry ID at 00:30.90');
  await p.tap('.row .scratch[data-id="E50-S001"]');
  await p.tap('.row .swap[data-id="E50-S004"]');
  await p.tap('.target[data-heat="2"][data-lane="3"]');
  await p.tap('.retired button');
  assert.equal(await p.getAttribute('#extras .person','data-id'),'E50-S001');
  await p.tap('.row .scratch[data-id="E50-S007"]');
  await p.tap('#files');
  const [file]=await Promise.all([p.waitForEvent('download'),p.tap('#exportCsv')]);await file.saveAs('output/edge.csv');
  await p.tap('.close');await p.tap('#entries');
  await p.screenshot({path:'output/edge-entries.png',animations:'disabled'});
  assert(await p.locator('#panel').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await p.tap('.close');await p.tap('#seed');await p.tap('#doSeed');
  assert.equal(await p.locator('.row .person[data-id="E50-S001"]').count(),1);
  assert.equal(await p.locator('.row .person[data-id="E50-S007"]').count(),0);
  assert.equal(await p.locator('.retired').count(),1);
  console.log('PASS narrow entry list, unassigned restoration, scratch survives reseed');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

