const run=require('./run.cjs'), assert=require('node:assert/strict'), fs=require('node:fs');
const prefix=process.argv[2] || 'flow';
const cmp=(a,b,tag)=>{assert(a===b,tag+' does not match')};
function tools(p,width,phone) {
 const dest='output/'+prefix+'-'+width+'-';
 const hit=sel=>p.locator(sel)[phone?'tap':'click']({timeout:3200});
 const shot=async (name)=>{await p.waitForTimeout(180);await p.screenshot({path:dest+name+'.png'})};
 const stat=()=>p.evaluate(()=>({tool:AppConfig.TOOL.name,layer:AppConfig.layer.id,zoom:AppConfig.ZOOM,history:State.action_history.map(a=>a.action_id),index:State.action_history_index,json:FileSave.export_as_json()}));
 const native=()=>p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
 const visible=()=>p.locator('#proof-image').evaluate(c=>c.toDataURL());
 const note=(...a)=>console.log(width,...a);
 const paintGesture=async (sel,xf,yf,xt,yt)=>{
  let r=await p.locator(sel).boundingBox(), x=r.x+r.width*xf,y=r.y+r.height*yf,dx=(xt-xf)*r.width,dy=(yt-yf)*r.height;
  if (phone){
   const session=await p.context().newCDPSession(p);
   async function action(type,i){let touchPoints=type==='touchEnd'?[]:[{x:x+dx*i/12,y:y+dy*i/12,id:1,radiusX:2,radiusY:2,force:0.6}];await session.send('Input.dispatchTouchEvent',{type,touchPoints})}
   await action('touchStart',0);
   for(let i=1;i<=12;i++)await action('touchMove',i);
   await action('touchEnd',12); await session.detach();
  }else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+dy,{steps:14});await p.mouse.up()}
  await p.waitForTimeout(140);
 };
 async function choose(button,file){
  const [c]=await Promise.all([p.waitForEvent('filechooser',{timeout:3500}),button()]);
  await c.setFiles(file)
 }
 async function open(file,key=false){
  if(key){
   for(let k of ['Tab','Enter','ArrowDown','ArrowRight'])await p.keyboard.press(k);
   await choose(()=>p.keyboard.press('Enter'),file);
  }else{
   await hit('#main_menu_0_0');await hit('#main_menu_1_2');
   await choose(()=>hit('#main_menu_2_0'),file);
  }
  await p.waitForFunction(()=>AppConfig.layers[0]?.type==='image'&&AppConfig.layers[0].link?.complete);
  await p.waitForTimeout(220);
 }
 async function save(sel,name){
  const [dl]=await Promise.all([p.waitForEvent('download',{timeout:4000}),hit(sel)]);
  await dl.saveAs(dest+name);note('Downloaded',dl.suggestedFilename());return dest+name;
 }
 async function pixels(file,before,after,seam){
  const img='data:image/png;base64,'+fs.readFileSync(file).toString('base64');
  const info=await p.evaluate(async({img,before,after,seam})=>{
   async function read(uri){
    let a=new Image();a.src=uri;await a.decode();let c=document.createElement('canvas');c.width=a.width;c.height=a.height;
    let x=c.getContext('2d');x.drawImage(a,0,0);
    return {width:c.width,height:c.height,d:x.getImageData(0,0,c.width,c.height).data}
   }
   const res=await read(img),l=await read(before),r=await read(after);let wrong=0,changedLeft=0,changedRight=0;
   for(let i=0;i<res.d.length;i+=4){
    let left=(i/4%res.width)<seam;
    for(let j=i;j<i+4;j++){
     if(l.d[j]!==r.d[j])left?changedLeft++:changedRight++;
     if(res.d[j]!==(left?l:r).d[j])wrong++;
    }
   }
   return {width:res.width,height:res.height,rightWidth:r.width,rightHeight:r.height,seam,wrong,changedLeft,changedRight};
  },{img,before,after,seam});
  note('RGBA check',info);assert.equal(info.width,info.rightWidth);assert.equal(info.height,info.rightHeight);assert.equal(info.wrong,0);
  return info
 }
 async function visibility(){
  if(phone){await hit('#mobile_menu_button');await p.waitForTimeout(270)}
  await hit('#layers .item:first-child .visibility');
  if(phone){await hit('#mobile_menu_button');await p.waitForTimeout(250)}
  await p.waitForTimeout(130)
 }
 const assertSession=async(s,name)=>{
  const now=await stat();let fields=Object.keys(s).filter(key=>JSON.stringify(now[key])!==JSON.stringify(s[key]));
  note(name,'state changes',fields);assert.deepEqual(fields,[]);
 }
 return {hit,shot,stat,native,visible,note,paintGesture,choose,open,save,pixels,visibility,assertSession,dest}
}
module.exports=tools;
if (require.main===module) run(async({pg:p,width,phone,fresh})=>{
 const t=tools(p,width,phone),{hit,shot,stat,native,visible,note,paintGesture,choose,open,save,pixels,visibility,assertSession,dest}=t;
 await open('input/fixtures/harbor-draft.json',!phone);
 await shot('draft');
 const initial=await native(), s0=await stat();
 assert.equal(JSON.parse(s0.json).layers.length,2);
 if(!phone) {
   for(let i=0;i<12&&!(await p.evaluate(()=>document.activeElement.id==='proof-pin'));i++)await p.keyboard.press('Tab');
   assert.equal(await p.evaluate(()=>document.activeElement.id),'proof-pin');await p.keyboard.press('Enter');
 } else {await hit('#proof-compare');await hit('#proof-first')}
 await shot('pinned');
 await assertSession(s0,'after pin');
 await paintGesture('#canvas_minipaint',.09,.72,.90,.72);
 const edited=await native(),s1=await stat();assert.notEqual(s1.index,s0.index);assert(initial!==edited,'painting did not affect pixels');note('Paint',s1.index,s1.layer,s1.tool);
 await shot('paint');
 if(phone)await hit('#undo_button');else await p.keyboard.press('Control+z');
 await p.waitForTimeout(150);cmp(await native(),initial,'Undo');
 const undoState=await stat();
 await hit('#proof-compare');
 await hit('[data-view=after]');cmp(await visible(),initial,'after undo');
 await hit('[data-view=split]');await paintGesture('#proof-slider',.50,.50,.24,.50);
 if(phone)await hit('#proof-exit');else await p.keyboard.press('Escape');
 await assertSession(undoState,'after dragging with redo available');
 if(phone)await hit('#proof-redo');else await p.keyboard.press('Control+y');
 await p.waitForTimeout(140);cmp(await native(),edited,'Redo');
 await visibility();
 const hidden=await native();cmp(hidden,initial,'hiding stroke');
 await hit('#proof-compare');await hit('[data-view=after]');cmp(await visible(),hidden,'hidden layer after');await hit('#proof-exit');
 await visibility();cmp(await native(),edited,'showing stroke');
 const s2=await stat(); await hit('#proof-compare');
 if(!phone) {
  await p.keyboard.press('Home');assert.equal(await p.locator('#proof-slider').getAttribute('aria-valuenow'),'0');
  await p.keyboard.press('End');assert.equal(await p.locator('#proof-slider').getAttribute('aria-valuenow'),'240');
  await p.keyboard.press('Shift+ArrowLeft');await p.keyboard.press('ArrowLeft');
  assert.equal(await p.locator('#proof-slider').getAttribute('aria-valuenow'),'229');
  await p.keyboard.press('Control+z');await p.keyboard.press('Delete');await p.keyboard.press('b');
  await assertSession(s2,'review key isolation');
 }
 await hit('[data-view=before]');cmp(await visible(),initial,'pin');await shot('before');
 await hit('[data-view=after]');cmp(await visible(),edited,'after');await shot('after');
 await hit('[data-view=split]');await paintGesture('#proof-slider',phone?.24:.95,.5,.342,.5);
 const seam=Number(await p.locator('#proof-slider').getAttribute('aria-valuenow'));assert(Math.abs(82-seam)<=1,'divider expected x=82 got '+seam);
 await shot('proof');
 const png=await save('#proof-download','split.png');let proof=await pixels(png,initial,edited,seam);
 assert(proof.changedLeft>0&&proof.changedRight>0);
 const portable=await save('#proof-save','portable.comparison.json');
 const file=JSON.parse(fs.readFileSync(portable,'utf8'));assert.equal(file.miniPaintComparison.split,seam/240);
 cmp(file.miniPaintComparison.before,initial,'portable before');
 await hit('#proof-exit');await assertSession(s2,'review + split PNG + comparison save');
 await hit('#main_menu_0_0');await hit('#main_menu_1_5');await shot('export');
 await p.waitForTimeout(200);
 const full=await save('[data-id=popup_ok]','full.png');await pixels(full,initial,edited,0);
 await hit('#main_menu_0_0');await hit('#main_menu_1_6');await shot('json');
 const normal=await save('[data-id=popup_ok]','normal.json');
 assert.deepEqual(JSON.parse(fs.readFileSync(normal,'utf8')),JSON.parse(s2.json));note('native Save As matches');
 const q=await fresh(),qt=tools(q,width,phone);
 try{
  if(phone){
   await qt.hit('#proof-compare');
   await qt.choose(()=>qt.hit('#proof-open'),'input/fixtures/harbor-draft.json');
   await q.locator('#proof-message').waitFor({state:'visible'});await qt.shot('plain-as-proof');
   await qt.choose(()=>qt.hit('#proof-open'),portable);
  }else{
   await qt.open(portable,true);await qt.hit('#proof-compare');
  }
  await q.locator('#proof-slider').waitFor({state:'visible'});
  assert.equal(await q.locator('#proof-slider').getAttribute('aria-valuenow'),String(seam));
  cmp(await qt.native(),edited,'restored project');
  await qt.hit('[data-view=before]');cmp(await qt.visible(),initial,'restored before');
  await qt.hit('#proof-exit');await qt.paintGesture('#canvas_minipaint',.12,.20,.86,.20);
  let later=await qt.native();assert(later!==edited,'no additional edit after restore');
  await qt.hit('#proof-compare');await qt.shot('resumed');
  assert.equal(await q.locator('#proof-slider').getAttribute('aria-valuenow'),String(seam));
  const late=await qt.save('#proof-download','resumed.png');await qt.pixels(late,initial,later,seam);
  await qt.hit('[data-view=before]');cmp(await qt.visible(),initial,'before after new edit');
  await qt.hit('#proof-replace');await qt.hit('[data-view=before]');cmp(await qt.visible(),later,'replace before');
  await qt.hit('#proof-exit');await qt.hit('#undo_button');await q.waitForTimeout(120);
  await qt.hit('#proof-compare');await qt.hit('[data-view=before]');cmp(await qt.visible(),later,'replace fixed after undo');
  await qt.hit('[data-view=after]');cmp(await qt.visible(),edited,'after undo after pin');
  note('PASS');
 }catch(e){await q.screenshot({path:dest+'fresh-fail.png'});throw e}finally{await q.close()}
});
