const {session,sleep,save,actions,cp,path,D,fs}=require('./helpers.cjs');
const {menu}=require('./native.cjs');
async function flow(t){
 const {p,out,press,data,keys,k,hit,i,mobile,snap,log,view}=t;
 const cap=async name=>{await snap(name);let e=await data(name);console.log(i,name,e.map(a=>a[2]));return e};
 const open=async(filename,importing=false)=>{
  let label=importing?'#palette-import':'#tool_open';
  if(!importing){if(mobile)await hit(47,17);else await menu(t,'tool_open')}
  let ch=p.waitForEvent('filechooser',{timeout:4000});if(mobile||importing)await press(label);else await k('Enter');let event=await ch;
  log('file chooser',filename,await event.element().getAttribute('accept'));await event.setFiles(filename);await sleep(600)
 };
 const download=async(exporting,basename)=>{
  if(!exporting){if(mobile)await hit(47,17);else await menu(t,'tool_save_as')}
  let dl=p.waitForEvent('download',{timeout:6000}).catch(()=>null);
  if(mobile||exporting)await press(exporting?'#palette-export':'#tool_save_as');else await k('Enter');await sleep(480);await snap(basename+'-ack');
  let d=await dl;if(!d)throw Error('No download '+basename);
  let dest=out+'/'+basename+'-'+path.basename(d.suggestedFilename());await d.saveAs(dest);log('saved',dest);return dest;
 };
 const input=async(id,value,replace=false)=>{
  await press(id);if(replace){if(mobile)await k('End',...Array.from({length:Math.min(45,(await p.locator(id).inputValue()).length)},()=> 'Backspace'));else await k('Control+a')}
  log('keyboard text',value);await p.keyboard.insertText(value);
 };
 const init=async()=>{if(mobile)await t.prefs();else{await keys('Tab','Tab','Enter');await sleep(340)}await snap('prefs-accepted')};
 const freshColor=async()=>{
  await press('#palette-toggle');await press('#palette-new');await snap('new');await input('#palette-name','Lighthouse '+i,true);
  await input('input[aria-label="Hex color 1"]','#9B436D',true);await press('#palette-add');await snap('add');await input('input[aria-label="Hex color 2"]','#07C5C9',true);await snap('named');await press('#palette-save');await snap('saved');
  await press('#palette-edit');await input('#palette-name','Jetty '+i,true);await input('input[aria-label="Hex color 1"]','#7046DA',true);
  await press('#palette-save');await snap('edited');let controls=await view();console.log('palette',i,JSON.stringify(controls.filter(a=>a[2].includes('Fill with'))));save(out+'/saved-controls.json',controls);
  return await download(true,'swatches')
 };
 const fill=async(n=0)=>{let ctr=(await view()).filter(a=>a[2].startsWith('Fill with '))[n];if(!ctr)throw Error('no swatches');let [a,b,c,x,y,w,h]=ctr;await hit(x+w/2,y+h/2)};
 const undo=async name=>{await press('#tool_undo');return await cap(name+'-undo')},redo=async name=>{await press('#tool_redo');return await cap(name+'-redo')};
 return {init,cap,open,download,input,freshColor,fill,undo,redo}
}
async function exercise(fresh,tab,i,dir){
 let b=await fresh(),t=await actions(await tab(b,i,dir+i)),x=await flow(t);try{
 await x.init();await x.open(D+'/sapphire.svg');await x.cap('opened');let colors=await x.freshColor();
 let shape=async id=>{if(i!==2)return await t.press('#'+id);let bb=await t.p.locator('#'+id).boundingBox(),y=bb.y+bb.height/2;await t.hit(bb.x+bb.width/2,y<60?65:y)};await shape('field');await t.press('#palette-multi');await shape('copper');await t.snap('selected');await x.fill();await x.cap('multi');await x.undo('multi');await x.redo('multi');await x.undo('multi-baseline');
 await t.snap('check-multi');let mode=await t.p.locator('#palette-multi').getAttribute('aria-pressed');t.log('multi-mode',mode);if(mode==='true')await t.press('#palette-multi');await t.hit(...[[798,484],[259,164],[259,164]][i]);await shape('field');await x.fill(1);await x.cap('single');await x.undo('single');await x.redo('single');
 await t.press('#palette-toggle');let file=await x.download(false,'artwork');t.p.removeAllListeners('dialog');t.p.on('dialog',async q=>{t.log('reload-confirm',q.type());await q.accept()});await t.p.reload({waitUntil:'domcontentloaded',timeout:16000});await sleep(1300);await t.snap('reload');await t.press('#palette-toggle');await t.snap('stored-palette');await b.close();
 b=await fresh();t=await actions(await tab(b,i,dir+i+'-fresh'));x=await flow(t);await x.init();await x.open(file);await x.cap('reopened');await t.press('#palette-toggle');await x.open(colors,true);await t.snap('imported');await shape('copper');await x.fill();await x.cap('new-edit');await x.undo('new-edit');await x.redo('new-edit');await x.undo('restore');
 await t.press('#palette-toggle');let pos=i?[216,152,249,184]:[714,465,752,489];await t.hit(20,i?266:303);await t.drag(...pos);await x.cap('draw');await x.undo('draw');await x.redo('draw');
 }catch(e){console.log('stopped',i,e.stack);await t.snap('stopped');save(t.out+'/stop-controls.json',await t.view())}finally{await b.close()}
}
if(require.main===module)session(async({fresh,tab})=>{await Promise.all([0,1,2].map(i=>exercise(fresh,tab,i,process.argv[2]||'palette')))});
module.exports={flow,exercise};
