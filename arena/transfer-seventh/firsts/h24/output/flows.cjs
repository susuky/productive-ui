const assert = require('assert/strict'), fs = require('fs'), path = require('path');
const out = 'output/'+(process.env.OUT||'flow');
fs.mkdirSync(out,{recursive:true});
async function actions(page,width) {
 const mobile = width < 700;
 const cd = mobile && await page.context().newCDPSession(page);
 const act = async selector => {
  const item = typeof selector==='string' ? page.locator(selector) : selector;
  await (mobile? item.tap() : item.click());
 };
 const log = (...a)=>console.log(width,...a);
 const wait = (n=125)=>page.waitForTimeout(n);
 const shot = name =>page.screenshot({path:out+'/'+width+'-'+name+'.png'});
 const button = label=>page.getByText(label,{exact:true}).first();
 const openFile = async name=>{
  await act(button('File'));await act(button('Open'));
  if(!process.env.STOCK)await shot('picker');
  const [chooser]=await Promise.all([page.waitForEvent('filechooser'),act(button('Open File'))]);
  await chooser.setFiles(name);
  await page.waitForFunction(()=>AppConfig.layers.some(l=>l.type==='image'&&l.link?.complete)&&State.action_history_index>=1);
  await wait(180);
 };
 const state = async label=>{
  const x = await page.evaluate(()=>({dims:[AppConfig.WIDTH,AppConfig.HEIGHT],zoom:AppConfig.ZOOM,tool:AppConfig.TOOL.name,id:AppConfig.layer.id,
      layers:AppConfig.layers.map(l=>[l.name,l.type,l.visible,l.data?.length]),history:State.action_history.map(x=>x.action_id),index:State.action_history_index,
      canvas:document.querySelector('#canvas_minipaint').getBoundingClientRect().toJSON()}));
  log(label,JSON.stringify(x));
  return x;
 };
 const pixels=async (label,selector='')=>{
  const data = await page.evaluate(s=>(s?document.querySelector(s):FileSave.build_save_canvas('PNG','All').canvas).toDataURL(),selector);
  const buf = Buffer.from(data.split(',')[1],'base64');
  if(label)fs.writeFileSync(out+'/'+width+'-'+label+'.png',buf);
  return data;
 };
 const drag = async(selector,x0,y0,x1,y1,steps=15)=>{
  const rect = await page.locator(selector).boundingBox();
  const point = i=>({x:Math.round(rect.x+rect.width*(x0+(x1-x0)*i/steps)),y:Math.round(rect.y+rect.height*(y0+(y1-y0)*i/steps))});
  if(mobile) {
   const touch=(type,touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints});
   await touch('touchStart',[point(0)]);
   for(let i=1;i<=steps;i++)await touch('touchMove',[point(i)]);
   await touch('touchEnd',[]);
  }else{
   await page.mouse.move(point(0).x,point(0).y);await page.mouse.down();await page.mouse.move(point(steps).x,point(steps).y,{steps});await page.mouse.up();
  }
  await wait();
 };
 const download = async (name,selector)=>{
  const [dl]=await Promise.all([page.waitForEvent('download'),act(selector)]);
  const filename=out+'/'+width+'-'+name;
  await dl.saveAs(filename);
  log('Downloaded',dl.suggestedFilename(),fs.statSync(filename).size);
  return filename;
 };
 const checkReview = async(name,before,after=null)=>{
  const beforeReview=await state('Pre '+name);
  const current = await pixels(name+'-current');
  if (after!==null) assert.ok(after===current, name+' matches expected After');
  await act('#proof-access');await wait(60);
  assert.equal(await page.locator('#proof').isVisible(),true);
  assert.ok((await pixels(name+'-before','#proof-images canvas:first-child'))===before,'Before mismatch '+name);
  assert.ok((await pixels(name+'-after','#proof-images canvas:last-child'))===current,'After mismatch '+name);
  await shot(name+'-split');
  await act('#resume');await wait(60);
  assert.deepEqual(await state('Post '+name),beforeReview);
  assert.ok((await pixels(null))===current,'review changed current');
 };
 const native = async (option,name)=>{
  await act(button('File'));await act(button(option));
  await wait(160);await shot('native-'+option);
  await download(name,'[data-id=popup_ok]');await wait();
 };
 const toggle = async()=>{
  if(mobile) await act('#mobile_menu_button');
  await shot('layers');
  await act('.layers_list .item.active .visibility');await wait();
  if(mobile) await act('#mobile_menu_button');
 };
 return {act,log,wait,shot,button,openFile,state,pixels,drag,download,checkReview,native,toggle};
}
async function flow(open,width) {
 let page=await open(width);
 try {
 const {act,log,wait,shot,button,openFile,state,pixels,drag,download,checkReview,native,toggle}=await actions(page,width);
 await openFile('input/fixtures/harbor.png'); await shot('open');
 await state('open');
 await drag('#canvas_minipaint',.07,.34,.93,.34);
 const first=await state('stroke1'); assert.equal(first.layers.length,2);
 const before=await pixels('initial');
 await act('#proof-access');await shot('pin');
 await drag('#canvas_minipaint',.08,.68,.92,.68);
 const after=await pixels('edited');
 assert.notEqual(before===after,true);
 const edited=await state('stroke2');
 await act('#proof-access'); await wait(); await shot('compare');
 assert.equal(await page.locator('#proof').isVisible(),true);
 assert.ok((await pixels(null,'#proof-images canvas:first-child'))===before,'first pin');
 assert.ok((await pixels(null,'#proof-images canvas:last-child'))===after,'first after');
 for(const mode of ['before','after','split']) {
  await act('[data-mode='+mode+']');
  await wait(50);await shot(mode);
  assert.equal(await page.locator('#proof-frame').getAttribute('data-view'),mode);
 }
 await drag('#proof-slider',.50,.50,.327,.50);
 let x=Number(await page.locator('#proof-slider').getAttribute('aria-valuenow'));
 log('cut',x);assert.ok(Math.abs(x-78)<3,'divider moved');
 await shot('dragged');
 await download('client.png','#export-split');
 const project=await download('portable.json','#save-proof');
 const json = JSON.parse(fs.readFileSync(project,'utf8'));
 assert.equal(json.comparison.split,x/240);
 assert.ok(json.comparison.before===before);
 await act('#resume');await wait();
 assert.deepEqual(await state('after review'),edited);
 await act('#undo_button');await wait();await checkReview('undo',before,before);
 await act('#redo_button');await wait();await checkReview('redo',before,after);
 await toggle();await checkReview('hidden',before);
 await toggle();await checkReview('shown',before,after);
 await native('Export','current.png');await native('Save As','native.json');
 assert.deepEqual(JSON.parse(fs.readFileSync(out+'/'+width+'-native.json','utf8')),json);
 await page.context().close();
 page=await open(width);
 const f=await actions(page,width);
 await f.openFile(project);
 await f.shot('reopened');await f.checkReview('reloaded',before,after);
 await f.drag('#canvas_minipaint',.14,.8,.81,.14);await f.state('new edit');
 assert.ok(await f.pixels(null)!==after);
 await f.checkReview('anotherEdit',before);
 await f.act('#proof-access');
 assert.equal(Number(await page.locator('#proof-slider').getAttribute('aria-valuenow')),x);
 await f.act('#repin');await f.shot('replace');await f.act('#replace-proof [value=cancel]');
 await f.act('#repin');await f.act('#replace-proof [value=replace]');await f.wait();
 const newPin=await f.pixels('newPin');
 await f.drag('#canvas_minipaint',.6,.05,.6,.95);
 await f.checkReview('repinned',newPin);
 log('PASS');
 }catch(e){
  console.error(width, e.message.slice(0,700),e.stack?.split('\n').slice(-5).join('\n'));
  if(!page.isClosed())await page.screenshot({path:out+'/'+width+'-failure.png'});
  process.exitCode=1;
 } finally {await page.context().close();}
}
module.exports={actions,flow,out};
if(require.main===module)require('./host.cjs')(async open=>{
 for(const width of (process.env.WIDTHS||'320,1440,390').split(',').map(Number))await flow(open,width);
});
