const runner=require('./run.cjs'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const out=__dirname;
const fixture=file=>path.resolve(out,'../input/fixtures/',file);
const log=(...args)=>console.log(...args);
const results=[];
async function setup(fresh,w,orig=false){
 const test=await fresh(w,orig);
 const {page:p,ctx,capture,press}=test;
 const mobile=w!==1440,loc=s=>p.locator(s),tap=s=>press(loc(s)),wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const cdp=mobile?await ctx.newCDPSession(p):null;
 const errors=[];p.on('filechooser',()=>{});
 p.on('pageerror',error=>errors.push(error.message));
 await p.evaluate(()=>{window.touchCount=0;document.addEventListener('touchstart',()=>window.touchCount++,true)});
 async function drag(selector,x0,y0,x1,y1) {
   const r=await loc(selector).boundingBox();
   const point=(x,y)=>({x:Math.round(r.x+x*r.width),y:Math.round(r.y+y*r.height)});
   const start=point(x0,y0);
   const dispatch=(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]});
   if(mobile)await dispatch('touchStart',start);
   else {await p.mouse.move(start.x,start.y);await p.mouse.down()}
   for(let i=1;i<=14;i++){
    const pos=point(x0+(x1-x0)*i/14,y0+(y1-y0)*i/14);
    if(mobile)await dispatch('touchMove',pos);
    else await p.mouse.move(pos.x,pos.y);
   }
   if(mobile)await dispatch('touchEnd');else await p.mouse.up();
   await wait(75);
 }
 async function tabTo(selector){
  for(let i=0;i<100;i++){
   if(await p.evaluate(s=>document.activeElement.matches(s),selector))return;
   await key('Tab');
  }
  throw Error('Tab never reached '+selector);
 }
 async function openFile(file,viaMenu=false){
   if (viaMenu) {
     if(!mobile){
       await key('Tab');
       assert.equal(await p.evaluate(()=>document.activeElement.id),'main_menu_0_0');
       for(const k of ['ArrowDown','ArrowDown','ArrowRight']) await key(k);
       assert.equal(await p.evaluate(()=>document.activeElement.id),'main_menu_2_0');
     }else {
       await tap('#main_menu_0_0');await tap('#main_menu_1_2');
       await capture('open-menu');
     }
   }
   const [chooser]=await Promise.all([p.waitForEvent('filechooser'),viaMenu?(mobile?tap('#main_menu_2_0'):key('Enter')):tap('#open-art')]);
   await chooser.setFiles(file);
   await p.waitForFunction(()=>AppConfig.WIDTH===240&&AppConfig.HEIGHT===160&&AppConfig.layers[0]?.link?.complete&&State.action_history_index>0);
   await wait(170);
 }
 async function download(action,name) {
   const [dl]=await Promise.all([p.waitForEvent('download'),action()]);
   const file=path.join(out,w+'-'+name);
   await dl.saveAs(file);log('downloaded',dl.suggestedFilename(),fs.statSync(file).size);
   return file;
 }
 async function nativeSave(kind) {
   await tap('#main_menu_0_0');
   await tap(kind==='png'?'#main_menu_1_5':'#main_menu_1_6');
   await wait(220);
   await capture('dialog-'+kind);
   const type=await loc('input[name=type]:checked, select#pop_data_type').inputValue();
   assert(type.startsWith(kind.toUpperCase()),'wrong type '+type);
   return download(()=>tap('[data-id=popup_ok]'),'native.'+kind);
 }
 const art=()=>p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
 const doc=()=>p.evaluate(()=>({width:AppConfig.WIDTH,height:AppConfig.HEIGHT,tool:AppConfig.TOOL.name,layer:AppConfig.layer.id,
   zoom:AppConfig.ZOOM,history:State.action_history.map(x=>x.action_id),index:State.action_history_index,
   layers:AppConfig.layers.map(({id,visible,type,x,y,width,height,name,data,order})=>({id,visible,type,x,y,width,height,name,data,order}))}));
 const checkProof=async(before,after)=>{
   const [matchBefore,matchAfter]=await p.evaluate(([b,a])=>[document.querySelector('#proof-before').toDataURL()===b,document.querySelector('#proof-after').toDataURL()===a],[before,after]);
   assert(matchBefore,'before changed');assert(matchAfter,'after did not reflect rendered artwork');
 };
 async function verify(file,before,after,boundary){
   const source='data:image/png;base64,'+fs.readFileSync(file).toString('base64');
   const value=await p.evaluate(async ([before,after,source,cut])=>{
     const [left,right,image]=await Promise.all([before,after,source].map(async src=>{
       const bitmap=new Image();bitmap.src=src;await bitmap.decode();
       const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
       canvas.width=bitmap.width;canvas.height=bitmap.height;ctx.drawImage(bitmap,0,0);
       return ctx.getImageData(0,0,canvas.width,canvas.height);
     }));
     let diff=0;
     for(let i=0;i<image.data.length;i++)if(image.data[i]!==((Math.floor(i/4)%image.width)<cut?left:right).data[i])diff++;
     return {width:image.width,height:image.height,cut,diff};
   },[before,after,source,boundary]);
   log('decoded RGBA compare',value);
   assert.deepEqual(value,{width:240,height:160,cut:boundary,diff:0});
 }
 return {...test,errors,loc,tap,key,wait,drag,tabTo,openFile,download,nativeSave,art,doc,checkProof,verify,mobile};
}
async function scenario(fresh,w){
 const result={width:w,checks:[]};results.push(result);
 const pass=(name)=>{result.checks.push(name);log(w,'PASS',name)};
 let t;
 try {
 t=await setup(fresh,w);
 const {page:p,capture,mobile,key,tap,loc,drag,wait,tabTo,openFile,doc,art,download,nativeSave,checkProof,verify}=t;
 const fixtureName=w===390?'harbor.png':'harbor-draft.json';
 await openFile(fixture(fixtureName),true);
 
 await capture('opened');
 assert.equal((await doc()).layers.length,w===390?1:2);
 pass('native File > Open > Open File '+fixtureName);
 const initial=await art();
 const stroke=y=>drag('#canvas_minipaint',.08,y,.91,y+.03);
 await stroke(.25);
 const before=await art();
 assert(before!==initial,'first edit absent');pass('brush before pin');
 const pinnedState=await doc();
 if(!mobile){await tabTo('#pin-art');await key('Enter')}else await tap('#pin-art');
 assert.deepEqual(await doc(),pinnedState);
 await stroke(.77);
 const after=await art();
 assert(after!==before,'second edit absent');pass('pin, paint again');
 const prior=await doc();
 await capture('edited');
 if(!mobile){await tabTo('#compare-art');await key('Enter')}else await tap('#compare-art');
 await checkProof(before,after);
 for(const mode of ['before','after','split']){
  await tap('[data-mode='+mode+']');
  assert.equal(await loc('#proof').getAttribute('data-view'),mode);
  if(mode!=='split')await capture(mode);
 }
 await drag('#proof-art',.5,.5,.31,.5);
 let cut=parseInt((await loc('#split-value').textContent()).split('·')[1]);
 log('drag split',cut);
 assert(Math.abs(cut-74)<=2,'divider did not move');
 if(!mobile){
   await key('ArrowRight');await key('Shift+ArrowRight');cut+=11;
   assert((await loc('#split-value').textContent()).includes(cut+' px'));
   await key('Control+z');
   assert.deepEqual(await doc(),prior);
 }
 assert(await loc('#divider').isVisible());
 assert(await p.evaluate(()=>{const r=document.querySelector('#divider').getBoundingClientRect();return !!document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('#divider')}));
 await capture('split');pass('review modes, divider '+(mobile?'touch':'mouse & keyboard'));
 const proof=await download(()=>tap('#export-proof'),'split.png');
 await verify(proof,before,after,cut);pass('pixel-perfect split');
 const project=await download(()=>tap('#save-project'),'project.json');
 const portable=JSON.parse(fs.readFileSync(project));assert.equal(portable.comparison.before,before);
 assert.equal(portable.comparison.split,cut/240);
 if(!mobile)await key('Escape');else await tap('#back-to-edit');
 assert.deepEqual(await doc(),prior);assert((await art())===after);
 pass('editor unchanged, portable saved');
 const review=async expected=>{
  await tap('#compare-art');await checkProof(before,expected);assert((await loc('#split-value').textContent()).includes(cut+' px'));
  await tap('#back-to-edit');
 };
 if(mobile)await tap('#undo_button');else await key('Control+z');await wait(60);
 assert((await art())===before,'native undo did not restore first edit');
 await review(before);
 if(mobile)await tap('#redo_button');else await key('Control+y');await wait(60);
 assert((await art())===after,'native redo did not restore second edit');
 await review(after);pass('undo, compare, redo, compare');
 const visibility=async()=>{
  if(mobile){await tap('#mobile_menu_button');await wait(270)}
  await capture('layers');
  await tap('#layers .item.active .visibility');
  if(mobile){await tap('#mobile_menu_button');await wait(270)}
 };
 await visibility();
 const hidden=await art();assert(hidden!==after);await review(hidden);
 await visibility();assert((await art())===after);await review(after);pass('hide and show active layer');
 const png=await nativeSave('png');await verify(png,after,after,0);pass('native complete PNG');
 const json=await nativeSave('json');
 const saved=JSON.parse(fs.readFileSync(json));assert.deepEqual(saved.layers,portable.layers);
 pass('native JSON preserved layers');
 if(mobile) {
  await tap('#left_mobile_menu_button');
  await tap('#select');
 }else await tap('#select');
 if(mobile)await tap('#mobile_menu_button');
 await tap('#layers .item:last-child .layer_name');
 if(mobile)await tap('#mobile_menu_button');
 await wait(150);
 const selectState=await doc();assert.equal(selectState.layer,selectState.layers[0].id);assert.equal(selectState.tool,'select');
 await review(after);assert.deepEqual(await doc(),selectState);pass('select tool and manually selected image layer preserved');
 await tap('#pin-art');await tap('#cancel-pin');await review(after);
 await tap('#pin-art');await tap('#confirm-pin');
 await tap('#compare-art');await checkProof(after,after);await tap('#back-to-edit');
 pass('cancel and replace before');
 result.touchStarts=await p.evaluate(()=>window.touchCount);
 assert.deepEqual(t.errors,[]);
 await t.ctx.close();
 t=await setup(fresh,w);
 await t.openFile(project);
 assert((await t.art())===after,'reopened work changed');
 await t.tap('#compare-art');await t.checkProof(before,after);
 assert((await t.loc('#split-value').textContent()).includes(cut+' px'));
 await t.tap('#back-to-edit');
 await t.drag('#canvas_minipaint',.09,.6,.88,.59);
 const third=await t.art();assert(third!==after,'fresh edit absent');
 await t.tap('#compare-art');await t.checkProof(before,third);await t.capture('reopened');
 const freshProof=await t.download(()=>t.tap('#export-proof'),'reopened-split.png');
 await t.verify(freshProof,before,third,cut);assert.deepEqual(t.errors,[]);
 pass('fresh context restored comparison and accepted edit');
 await t.ctx.close();
 t=await setup(fresh,w,true);
 await t.openFile(json,true);
 assert((await t.art())===after,'original miniPaint reopened a different composite');
 const restored=await t.doc();assert.deepEqual(restored.layers,prior.layers);assert.equal(restored.layer,prior.layer);
 await t.capture('ordinary');pass('ordinary miniPaint reopens JSON and matching layers');
 result.success=true;
 }catch(error){result.failure=String(error);console.error(w,'FAIL',error.stack?.slice(0,1350));if(t)await t.capture('failure-final').catch(()=>{})}
 finally{if(t)await t.ctx.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2))}
}
runner(async fresh=>{
 for(const w of (process.argv.length>2?process.argv.slice(2).map(Number):[1440,390,320]))await scenario(fresh,w);
 if(results.some(r=>!r.success))process.exitCode=1;
});
