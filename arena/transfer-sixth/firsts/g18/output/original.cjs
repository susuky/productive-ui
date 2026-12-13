const test=require('./harness.cjs'), assert=require("node:assert/strict");
test(async(open,url)=>{
 const p=await open(), k=p.keyboard, L=s=>p.locator(s), editor=()=>p.evaluate(()=>GraphvizOnline.editor.getValue());
 const first=await editor(); await p.shot("before");
 console.log('SVG nodes',await L('#review .node').count());
 console.log('viz model',await p.evaluate(async()=>{const v=await Viz.instance(),d=GraphvizOnline.editor.getValue();return ['dot_json','json0','json'].map(format=>{const r=v.render(d,{format});return [format,r.status,r.output?.slice(0,650)]})}));
 await p.act('#editor .ace_content'); await k.press('Control+End');await k.type(' ');assert.equal(await editor(),first+' ');await k.press('Control+z');assert.equal(await editor(),first);console.log('native undo OK');
 await k.press("Control+f"); await L(".ace_search_field").first().fill("cluster_1");await k.press('Enter');await p.waitForTimeout(100); console.log('search',await p.evaluate(()=>GraphvizOnline.editor.getSelectedText())); await k.press('Escape');
 await k.press("Control+,");await p.waitForSelector('#ace_settingsmenu');await p.shot('before-settings');console.log('settings',await L('#ace_settingsmenu').innerText());await k.press('Escape');
 await p.waitForTimeout(1700);
 const tr=()=>L('.svg-pan-zoom_viewport').getAttribute("transform"); console.log("original",await tr());
 await p.act('#svg-pan-zoom-zoom-in');await p.waitForTimeout(200);console.log('zoom',await tr());await p.mouse.move(1020,340);await p.mouse.down();await p.mouse.move(1090,390,{steps:10});await p.mouse.up();await p.waitForTimeout(180); console.log('pan',await tr());await p.act('#svg-pan-zoom-reset-pan-zoom');
 await p.act('#toggle-btn');await p.waitForTimeout(400);await p.act('#toggle-btn');await p.waitForTimeout(400);
 const rect=await L('#splitter').boundingBox();await p.mouse.move(rect.x+2,rect.y+200);await p.mouse.down();await p.mouse.move(572,240,{steps:6});await p.mouse.up();console.log('splitter',await L('#splitter').boundingBox());
 for(const engine of ['circo','neato','fdp','sfdp','twopi','osage','patchwork','nop','nop2','dot']){
  await L('#engine select').selectOption(engine);await p.waitForTimeout(190); console.log(engine,await L('#review').getAttribute('class'),await L('#error').innerText());
 }
 await L('#raw input').check();await p.waitForSelector('#text');console.log("raw",(await L('#text').innerText()).slice(0,60));await L('#raw input').uncheck();await p.waitForSelector('#review svg');
 for(const f of ['png','json','xdot','plain','ps','svg']){
  await L('#format select').selectOption(f);await p.waitForTimeout(180);
  console.log(f,await L('#download').getAttribute('download'), await L('#review').innerText().then(t=>t.slice(0,64)));
  if(['png','svg'].includes(f)){const dl=p.waitForEvent('download');await p.act('#download');await (await dl).saveAs('output/before.'+f)}
 }
 await p.act('#share');await p.waitForSelector('#shareurl');const link=await L('#shareurl').inputValue();console.log('Share',link.slice(0,82));const restored=await open(1440,900,link);assert.equal(first,await restored.evaluate(()=>GraphvizOnline.editor.getValue()));
 const mobile=await open(390,640);await mobile.shot("before-390");
 const pres=await open(1440,900,url+'?presentation=editable,hide-options,show-download');console.log('presentation',await pres.locator('#download').isVisible());
},'input/product').catch(e=>{console.error(e);process.exitCode=1});
