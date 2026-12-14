const run=require('./host.cjs');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const folder='output/'+(process.argv[2]||'journey');
fs.mkdirSync(folder,{recursive:true});
const reports=[];
async function exercise(pageAt,w){
 const phone=w!==1440;
 const dir=folder+'/'+w+'/';fs.mkdirSync(dir,{recursive:true});
 const report={width:w,checks:[],errors:[],steps:[],downloads:[]};
 reports.push(report);
 let p,phase;
 const check=(condition,msg)=>{assert.ok(condition,msg);report.checks.push(msg)};
 const step=t=>{phase=t;report.steps.push(t);console.log(w,t)};
 const shot=t=>p.screenshot({path:dir+t+'.png'});
 const act=async l=>phone?l.tap():l.click(), click=s=>act(p.locator(s));
 const pause=(ms=110)=>p.waitForTimeout(ms);
 const active=()=>p.evaluate(()=>document.activeElement.id);
 const tabTo=async id=>{
  for(let i=0;i<50;i++){
   if(await active()===id) return;
   await p.keyboard.press('Tab');
  }
  throw new Error('Tab did not reach '+id);
 };
 const create=async where=>{
  if(p) await p.close();
  p=await pageAt(w,where);
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>report.errors.push(e.message));
  const view=await p.evaluate(()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,touch:navigator.maxTouchPoints,language:navigator.language}));
  if(!report.viewport) report.viewport=view;
  check(view.width===w&&view.height===(phone?w===320?480:640:900)&&view.dpr===1&&!!view.touch===phone,'CSS viewport and input mode match '+w);
 };
 const open=async(file,keyboard=false)=>{
  if(keyboard) await tabTo('open-art');
  else{
   await click('#main_menu_0_0');
   await act(p.getByText('Open',{exact:true}).first());
  }
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),keyboard?p.keyboard.press('Enter'):act(p.getByText('Open File ...',{exact:false}).first())]);
  await chooser.setFiles(file);
  await p.waitForFunction(()=>AppConfig.WIDTH===240&&AppConfig.HEIGHT===160);
  await pause(170);
 };
 const fileAction=async text=>{
  await click('#main_menu_0_0');
  await act(p.getByText(text,{exact:true}).first());
 };
 const state=()=>p.evaluate(()=>({
  tool:AppConfig.TOOL.name,selected:AppConfig.layer.id,document:JSON.parse(FileSave.export_as_json()),
  history:State.action_history.map(a=>a.action_id),index:State.action_history_index,
  zoom:AppConfig.ZOOM,canvas:document.querySelector('#canvas_minipaint').getBoundingClientRect().toJSON()
 }));
 const raster=()=>p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
 const writeRaster=(data,n)=>fs.writeFileSync(dir+n+'.png',Buffer.from(data.split(',')[1],'base64'));
 const verifyImages=async(before,after)=>{
  const data=await p.evaluate(()=>Array.from(document.querySelectorAll('#proof-images canvas'),c=>c.toDataURL()));
  check(data[0]===before,'Before exactly matches pinned artwork');
  check(data[1]===after,'After exactly matches current full composite');
 };
 const download=async(selector,label)=>{
  const [file]=await Promise.all([p.waitForEvent('download'),click(selector)]);
  const path=dir+label+'.'+file.suggestedFilename().split('.').pop();
  await file.saveAs(path);
  report.downloads.push({name:file.suggestedFilename(),path});
  return path;
 };
 const seam=async()=>Number(await p.locator('#proof-divider').getAttribute('aria-valuenow'));
 const drag=async(x0,y0,x1,y1,cancel=false)=>{
  if(!phone){
   await p.mouse.move(x0,y0); await p.mouse.down();
   await p.mouse.move(x1,y1,{steps:15}); await p.mouse.up();return;
  }
  const session=await p.context().newCDPSession(p);
  const send=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y,id:1}]});
  await send('touchStart',x0,y0);
  for(let i=1;i<=15;i++) await send('touchMove',x0+(x1-x0)*i/15,y0+(y1-y0)*i/15);
  await send(cancel?'touchCancel':'touchEnd');await session.detach();
 };
 async function paint(y) {
  const r=await p.locator('#canvas_minipaint').boundingBox();
  await drag(r.x+19,r.y+y,r.x+r.width-15,r.y+y+4);
  await pause(180);
 }
 async function layer(){
  if(phone) await click('#mobile_menu_button');
  await act(p.locator('#layers .visibility').first());await pause();
  if(phone) {await click('#mobile_menu_button');await pause(240)}
 }
 async function review(){
  await click('#proof-start');await p.locator('#proof[open]').waitFor();await pause(80)
 }
 async function leave(){
  await click('#proof-edit');await pause();
 }
 async function compareCurrent(before,after){
  await review();await verifyImages(before,after);await leave();
 }
 try{
  step('Open draft with native chooser');await create();await open('input/fixtures/harbor-draft.json',!phone);
  let init=await state();
  check(init.document.layers.length===2&&init.selected===3,'Native two-layer draft loaded');
  const before=await raster();writeRaster(before,'pinned');
  await shot('opened');
  step('Pin after existing brush edit');
  if(phone) await click('#proof-start');
  else {await tabTo('proof-start');await p.keyboard.press('Enter')}
  await pause();
  check(await p.locator('#proof-start').innerText()==='Compare','Pin enters ready state');
  assert.deepStrictEqual(await state(),init);report.checks.push('Pin leaves document and history intact');
  step('Hide, compare and show native brush layer');
  await layer();const hidden=await raster();
  check(hidden!==before,'Hide changes visible image');
  const hiddenState=await state();
  await review();await verifyImages(before,hidden);
  await shot('hidden-layer');
  if(!phone) {
   check(await active()==='proof-divider','Keyboard focus at divider');
   for(const [key,x] of [['ArrowRight',121],['Shift+ArrowLeft',111],['End',240],['Home',0],['PageUp',24]]){
    await p.keyboard.press(key);check(await seam()===x,'Keyboard '+key+' → '+x+' px');
   }
   await p.keyboard.press('Control+z');await pause();
   await p.keyboard.press('Escape');await pause();
   check(await active()==='proof-start','Esc returns focus to Compare');
  }else await leave();
  assert.deepStrictEqual(await state(),hiddenState);report.checks.push('Review and keyboard leave history, selection, zoom and pixels alone');
  await layer();check(await raster()===before,'Show restores visible image');await compareCurrent(before,before);
  step('Native brush movement, undo and redo');
  await paint(31);const painted=await raster();writeRaster(painted,'after');
  check(painted!==before,'Real brush gesture changes visible pixels');
  await compareCurrent(before,painted);
  if(phone) await click('#undo_button');else await p.keyboard.press('Control+z');await pause(200);
  check(await raster()===before,'Undo restores original');
  const undone=await state();await compareCurrent(before,before);assert.deepStrictEqual(await state(),undone);
  if(phone){await click('#main_menu_0_1');await act(p.getByText('Redo',{exact:true}).first())}
  else await p.keyboard.press('Control+y');await pause(200);
  check(await raster()===painted,'Redo still works after review');
  const live=await state();
  await shot('edited');
  step('Inspect full Before, full After and drag split');
  await review();await verifyImages(before,painted);
  for(const view of ['before','after','split']){
   await click('[data-view="'+view+'"]');await pause(80);
   check(await p.locator('#proof-divider').isVisible()===(view==='split'),'Divider visibility in '+view);
   await shot('view-'+view);
  }
  const r=await p.locator('#proof-frame').boundingBox();
  const target=w===320?154:w===390?81:169;
  const startX=r.x+r.width*(await seam())/240;
  const targetX=r.x+r.width*target/240;
  const y=r.y+r.height+14;
  if(phone){
   const old=await seam();
   await drag(startX,y,targetX,y,true);await pause();
   check(await seam()===old,'Cancelled touch restores divider');
  }
  await drag(startX,y,targetX,y);await pause();
  const actual=await seam();
  report.move={input:phone?'touch':'mouse',startX,targetX,frame:r,intendedPixel:target,actualPixel:actual};
  check(Math.abs(actual-target)<=1,'Drag released at intended image pixel');
  await shot('dragged');
  await click('#proof-repin');await click('#proof-confirm button[value=cancel]');await pause();
  check(actual===await seam(),'Cancel replacement keeps seam');await verifyImages(before,painted);
  step('Download split and portable layered project');
  await download('#proof-export','client');
  const portable=await download('#proof-save','portable');
  const project=JSON.parse(fs.readFileSync(portable));const {comparison,...native}=project;
  assert.deepStrictEqual(native,live.document);check(Math.round(comparison.split*240)===actual,'Portable JSON contains original editable document and split');
  check(comparison.before===before,'Portable file has full Before image');
  await leave();assert.deepStrictEqual(await state(),live);report.checks.push('Review, drag, cancel, export and project save did not change tool, selected layer, document, history or canvas');
  step('Usual File → Export and File → Save As');
  await fileAction('Export ...');await pause();await shot('native-export');
  await download('#popups .buttons .button:not(.cancel):first-child','native-image');await pause(230);
  await fileAction('Save As ...');await pause();
  const regular=await download('#popups .buttons .button:not(.cancel):first-child','native-project');
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(regular)),native);report.checks.push('Native Save As retained exact editable JSON');
  step('Reopen standard project in untouched miniPaint');
  await create('input/product/');await open(regular);check(await raster()===painted,'Stock miniPaint reopened native project with original composite');
  assert.deepStrictEqual((await state()).document,native);await shot('stock');
  step('Open portable comparison in a fresh browser context');
  await create();await open(portable);await p.waitForFunction(()=>document.querySelector('#proof-start span').textContent==='Compare');
  assert.deepStrictEqual((await state()).document,native);check(await raster()===painted,'Fresh client received the entire editable project');await shot('reopened');
  await review();await verifyImages(before,painted);check(await seam()===actual,'Fresh client restored exact divider');await shot('restored');await leave();
  step('Edit again after transfer and replace Before');
  await paint(125);const later=await raster();writeRaster(later,'later');
  check(later!==painted,'Additional edit after transfer changed the image');
  await review();await verifyImages(before,later);check(await seam()===actual,'Retained split after another edit');
  await shot('continued');await download('#proof-export','client-later');
  await click('#proof-repin');await click('#proof-confirm button[value=replace]');await pause();
  await verifyImages(later,later);await leave();await paint(55);await compareCurrent(later,await raster());
  step('Open PNG via native chooser');
  await create();await open('input/fixtures/harbor.png');
  const image=await raster();check((await state()).document.layers.length===1,'PNG opens as native image layer');
  await paint(89);const afterEdit=await raster();check(image!==afterEdit,'Edit before pin from PNG');
  await click('#proof-start');await paint(116);const afterPin=await raster();check(afterPin!==afterEdit,'Edit after pin from PNG');
  await review();await verifyImages(afterEdit,afterPin);await shot('png-review');await leave();
  report.result='passed';
 }catch(e){
  console.error(w,phase,e.stack?.slice(0,1100));report.result='failed';report.failure={phase,error:e.message};
  if(p&&!p.isClosed()) {await shot('failure');console.log(w,(await p.locator('body').innerText()).slice(-450))}
 }finally{
  if(p&&!p.isClosed())await p.close();
  fs.writeFileSync(dir+'check.json',JSON.stringify(report,null,2))
 }
}
run(async pageAt=>{
 await exercise(pageAt,1440);
 await Promise.all([390,320].map(w=>exercise(pageAt,w)));
 console.log(reports.map(r=>[r.width,r.result,r.checks.length,r.errors]));
 if(reports.some(r=>r.result==='failed'))process.exitCode=1;
});
