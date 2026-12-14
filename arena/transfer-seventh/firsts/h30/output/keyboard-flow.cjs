const run=require('./host.cjs');
const fs=require('node:fs');const assert=require('node:assert/strict');
const folder='output/'+(process.argv[2]||'keys')+'/';
fs.mkdirSync(folder,{recursive:true});
run(async pageAt=>{
 const p=await pageAt(1440);p.setDefaultTimeout(5000);
 p.on('console',m=>console.log('browser',m.text()));
 await p.evaluate(()=>{for(const t of ['click','keydown'])document.addEventListener(t,e=>{if(['open-art','file_open'].includes(e.target.id))console.log(t,e.target.id,e.key,navigator.userActivation.isActive)},true)});
 const press=key=>p.keyboard.press(key), shot=file=>p.screenshot({path:folder+file+'.png'});
 const current=()=>p.evaluate(()=>[document.activeElement.id,document.activeElement.textContent.trim().slice(0,26)]);
 const tab=async(select,backwards=false)=>{
  for(let i=0;i<45;i++){
   if(await p.evaluate(s=>document.activeElement.matches(s),select)) {console.log('Tab',select,await current());return}
   await press(backwards?'Shift+Tab':'Tab');
  }
  throw Error('Tab missed '+select);
 };
 async function choose(f){
  await tab('#open-art');
  const listen=p.waitForEvent('filechooser');await p.waitForTimeout(150);await press('Enter');const c=await listen;
  await c.setFiles(f);await p.waitForTimeout(400);
 }
 const state=()=>p.evaluate(()=>({project:JSON.parse(FileSave.export_as_json()),zoom:AppConfig.ZOOM,tool:AppConfig.TOOL.name,layer:AppConfig.layer.id,index:State.action_history_index}));
 try{
  await choose('site/images/logo.png');
  assert.equal((await state()).project.info.width,120);
  await tab('#proof-start');await press('Enter');await p.waitForTimeout(100);
  await tab('#layers .visibility');await press('Enter');await p.waitForTimeout(150);
  await tab('#zoom_more');await press('Enter');await p.waitForTimeout(200);
  const initial=await state();console.log('Zoom and layer',initial.zoom,initial.layer,initial.project.layers[0].visible);
  await tab('#proof-start',true);await press('Enter');await p.waitForTimeout(100);
  assert.equal((await current())[0],'proof-divider');
  await press('Shift+ArrowLeft');await press('ArrowLeft');await shot('position');
  assert.equal(await p.locator('#proof-divider').getAttribute('aria-valuenow'),'49');
  for(const key of ['before','after','split']) {
   await tab('[data-view="'+key+'"]');await press('Enter');
   assert.equal(await p.locator('#proof').getAttribute('data-mode'),key);
  }
  await tab('#proof-repin');await press('Enter');await press('Escape');await p.waitForTimeout(150);
  assert.equal(await p.locator('#proof-confirm').isVisible(),false);assert.equal(await p.locator('#proof').isVisible(),true);
  for(const [b,f] of [['#proof-export','client.png'],['#proof-save','project.json']]){
   await tab(b);
   const [d]=await Promise.all([p.waitForEvent('download'),press('Enter')]);await d.saveAs(folder+f);
  }
  await press('Escape');await p.waitForTimeout(180);
  assert.deepEqual(await state(),initial);
  console.log('Keyboard-only alternate artwork, hide, review, downloads and return PASS');
  const broken=JSON.parse(fs.readFileSync(folder+'project.json'));broken.comparison.before='data:image/png;base64,broken';
  fs.writeFileSync(folder+'broken.json',JSON.stringify(broken));
  await tab('#open-art',true);await choose(folder+'broken.json');await shot('failure-message');
  assert.deepEqual(await state(),initial);assert.match(await p.locator('#proof-note').textContent(),/Could not read/);
  await choose(folder+'project.json');await p.waitForTimeout(150);
  assert.deepEqual((await state()).project,initial.project);
  await tab('#proof-start');await press('Enter');await p.waitForTimeout(100);
  assert.equal(await p.locator('#proof-divider').getAttribute('aria-valuenow'),'49');await shot('restored');
  console.log('Unreadable Before rejected without changing native project. Recovery PASS');
  await press('Escape');await p.waitForTimeout(120);
  await p.locator('#tools_container .pencil').click();await p.waitForTimeout(150);
  const pencil=await state();assert.equal(pencil.tool,'pencil');
  await p.locator('#proof-start').click();await p.keyboard.press('ArrowLeft');await p.keyboard.press('Escape');await p.waitForTimeout(130);assert.deepEqual(await state(),pencil);
  console.log('Non-default pencil tool preserved PASS');
 }catch(e){await shot('failure');throw e}
});
