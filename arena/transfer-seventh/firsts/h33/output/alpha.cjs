const run=require('./run.cjs'),tools=require('./workflows.cjs'),assert=require('node:assert/strict');
run(async({pg:p,width,phone,fresh})=>{
 const t=tools(p,width,phone);
 await t.open('input/fixtures/harbor.png',!phone);
 if(phone){await t.hit('#menu-scroll'); await p.waitForTimeout(130)}
 await t.hit('#main_menu_0_6');await t.hit('.menu_dropdown a:has-text("Settings")');
 await t.hit('#pop_data_transparency');await t.hit('[data-id=popup_ok]');
 await p.waitForTimeout(180);assert(await p.evaluate(()=>AppConfig.TRANSPARENCY),'transparency');
 await t.hit('#proof-compare');await t.hit('#proof-first');
 const initial=await t.native();
 await t.visibility();const hidden=await t.native();assert(initial!==hidden);
 await t.hit('#proof-compare');await t.paintGesture('#proof-slider',.5,.5,.615,.5);
 const seam=Number(await p.locator('#proof-slider').getAttribute('aria-valuenow'));
 await t.shot('transparent');
 const png=await t.save('#proof-download','alpha.png'); await t.pixels(png,initial,hidden,seam);
 const file=await t.save('#proof-save','alpha.comparison.json');
 const q=await fresh(),qt=tools(q,width,phone);
 try {
  await qt.open(file,!phone);assert(await q.evaluate(()=>AppConfig.TRANSPARENCY),'restored transparency'); assert((await qt.native())===hidden,'hidden image');
  await qt.hit('#proof-compare');await qt.hit('[data-view=before]');assert(await qt.visible()===initial);
  await qt.hit('#proof-exit');await qt.visibility();assert(await qt.native()===initial);
  console.log(width,'PASS hidden base, transparency and restored layer visibility');
 }finally{await q.close()}
});
