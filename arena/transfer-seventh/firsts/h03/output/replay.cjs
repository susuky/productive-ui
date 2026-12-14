const drive=require('./use.cjs'),assert=require('node:assert/strict'),fs=require('fs');
const folder='output/';
const prefix=process.argv[2]||'run';
require('./harness.cjs')(async visit=>{
for(const w of [1440,320,390]){
 let p,tools;
 const record=[];
 const path=name=>folder+prefix+'-'+name+'-'+w;
 const shot=name=>p.shot(prefix+'-'+name);
 const log=(what,detail)=>{record.push({what,detail});console.log(w,what,JSON.stringify(detail))};
 async function run(root='paint'){
  if(p)await p.context().close();
  p=await visit(w,root);tools=await drive(p,w);
  log('viewport',await p.evaluate(()=>({width:innerWidth,height:innerHeight,lang:navigator.language,scale:devicePixelRatio,touch:navigator.maxTouchPoints})));
 }
 const state=async()=>{const {focus,...rest}=await p.snap();return rest};
 const current=async()=>p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
 const split=async()=>Number(await p.locator('#proof-divider').getAttribute('aria-valuenow'));
 const read=async n=>p.locator('#proof-images canvas').nth(n).evaluate(c=>c.toDataURL());
 const save=(name,uri)=>fs.writeFileSync(path(name)+'.png',Buffer.from(uri.split(',')[1],'base64'));
 async function back(){
  if(tools.phone)await p.act('#proof-back');else await tools.key('Escape');
  await tools.sleep(100);assert.ok(!(await p.locator('#proof').isVisible()))
 }
 async function review(){
  if(tools.phone) await p.act('#review-proof');else await tools.key('Backslash');
  await p.locator('#proof-divider').waitFor()
 }
 async function assertReview(label,baseline,now,position){
  const prior=await state();
  await review();assert.equal(await split(),position);
  assert.ok(await read(0)===baseline,'pinned differs '+label);
  assert.ok(await read(1)===now,'live differs '+label);
  await shot(label);await back();assert.deepEqual(await state(),prior);
  log(label,{position,prior})
 }
 async function visibility(id){
  if(tools.phone){await p.act('#mobile_menu_button');await tools.sleep(280);await shot('layers')}
  await p.act('.visibility[data-id="'+id+'"]');
  if(tools.phone){await p.act('#mobile_menu_button');await tools.sleep(280)}
  await tools.sleep(80)
 }
 try{
 await run();
 const {phone,key,open,swipe,select,view,menu,saveAs,sleep}=tools;
 await open('input/fixtures/harbor-draft.json');
 const initial=await state();assert.equal(initial.layers.length,2);
 const original=await current();save('before',original);
 await select('pin-before');assert.deepEqual(await state(),initial);
 await swipe('#canvas_minipaint',.06,.33,.92,.33);
 const changed=await current();assert.ok(original!==changed);save('after',changed);
 const edited=await state();assert.equal(edited.layers.length,3);
 if(!phone){await p.act('#zoom_more');await sleep(150)}
 const pre=await state();
 await shot('edited');await select('review-proof');await sleep(100);
 assert.equal(await split(),120);assert.ok(original===await read(0));assert.ok(changed===await read(1));
 await shot('compare');
 if(phone){
  await swipe('#proof-art',.5,.5,.8,.4,9,true);assert.equal(await split(),120);log('touch cancel restored',120)
 }else{
  await key('ArrowRight');assert.equal(await split(),121);await key('ArrowLeft');assert.equal(await split(),120);
  await key('Control+z');await sleep(50);assert.deepEqual(await state(),pre);
  log('arrow keys and isolated Ctrl+Z','pass')
 }
 const gesture=await swipe('#proof-art',.5,.5,.3375,.42);
 const px=await split();log('drag',{gesture,target:81,actual:px});assert.ok(Math.abs(px-81)<=1);
 await shot('moved');
 for(const name of ['before','after','split']){await view(name);await shot(name+'-view');assert.equal(await split(),px)}
 await p.dl(()=>select('proof-export'),prefix+'-proof-'+w+'.png');
 await p.dl(()=>select('proof-project'),prefix+'-project-'+w+'.json');
 await back();
 assert.deepEqual(await state(),pre);assert.ok(changed===await current());
 log('unchanged editor on return',pre);
 if(phone)await p.act('#undo_button');else await key('Control+z');
 await sleep(150);assert.ok(await current()===original,'undo');
 await assertReview('undo',original,original,px);
 if(phone)await menu(1,1);else await key('Control+y');await sleep(150);
 assert.ok(await current()===changed,'redo');
 await assertReview('redo',original,changed,px);
 await visibility(3);
 const hidden=await current();assert.ok(hidden!==changed);
 await assertReview('hidden',original,hidden,px);
 await visibility(3);
 assert.ok(await current()===changed);
 await assertReview('shown',original,changed,px);
 await saveAs(prefix+'-native','PNG');await saveAs(prefix+'-native-layers','JSON');
 const project=JSON.parse(fs.readFileSync(path('project')+'.json'));
 const native=JSON.parse(fs.readFileSync(path('native-layers')+'.json'));
 log('brush status before and after native redo',[project.layers.at(-1).status,native.layers.at(-1).status]);
 assert.deepEqual(project.comparison,native.comparison);
 assert.deepEqual(project.data,native.data);
 assert.deepEqual(project.info,native.info);
 const content=p=>p.layers.map(({status,...rest})=>rest);
 assert.deepEqual(content(project),content(native));
 assert.equal(project.comparison.split,px/240);
 log('native Save As and Save project',{matchingContent:true,layers:project.layers.map(l=>[l.id,l.name]),fraction:project.comparison.split});
 await run();
 await tools.open(path('project')+'.json');
 assert.equal((await state()).active,edited.active);
 assert.ok(await current()===changed);
 await assertReview('restored',original,changed,px);
 await tools.swipe('#canvas_minipaint',.10,.79,.92,.79);
 const changed2=await current();assert.ok(changed2!==changed);
 save('edited-again',changed2);
 await assertReview('continued',original,changed2,px);
 await review();
 await p.dl(()=>tools.select('proof-export'),prefix+'-proof2-'+w+'.png');
 await p.dl(()=>tools.select('proof-project'),prefix+'-project2-'+w+'.json');
 await back();
 await run();
 await tools.open(path('project2')+'.json');
 await assertReview('restored-twice',original,changed2,px);
 await review();await tools.select('proof-repin');await shot('replace');
 await p.act('#confirm-pin button[value=cancel]');await tools.sleep(60);assert.ok(await read(0)===original);
 await tools.select('proof-repin');await p.act('#confirm-pin button[value=replace]');await tools.sleep(100);
 assert.ok(await read(0)===changed2);log('repin cancellation and confirmation','pass');
 await back();
 if(w===1440){
 await run('original');await tools.open(path('native-layers')+'.json');
 assert.ok(await current()===changed);assert.deepEqual((await state()).layers,edited.layers);
 await shot('unmodified-host');log('ordinary miniPaint reopen',await state())
 }
 log('journey','PASS')
 }catch(e){log('FAILED',e.stack);if(p)await shot('error');process.exitCode=1}
 finally{fs.writeFileSync(path('log')+'.json',JSON.stringify(record,null,2));if(p)await p.context().close()}
}
})
