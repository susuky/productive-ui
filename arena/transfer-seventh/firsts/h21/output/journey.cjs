const fs=require('fs'),assert=require('node:assert/strict'),dir='output/';
const host=require('./host.cjs');
const limit=s=>String(s).slice(0,500);
const results=[];
function saveFrame(path,png){fs.writeFileSync(dir+path,Buffer.from(png.split(',')[1],'base64'))}
const art=async p=>p.evaluate(()=>FileSave.build_save_canvas('PNG','All').canvas.toDataURL());
const view=async p=>p.locator('#proof-bitmap').evaluate(el=>el.toDataURL());
const doc=async p=>p.evaluate(()=>{const {comparison,...data}=JSON.parse(FileSave.export_as_json());return data});
async function native(api,cmd,output){
 const {page,tap,menu}=api;await menu('File');await menu(cmd);
 await page.waitForTimeout(90);if(cmd==='Export')assert.ok((await page.locator('#popup-group-type input:checked').inputValue()).startsWith('PNG'));
 await api.shot(cmd==='Export'?'native-png':'native-json');
 return download(api,'[data-id=popup_ok]',output);
}
async function download({page,tap},selector,output){
 const [f]=await Promise.all([page.waitForEvent('download',{timeout:5000}),tap(selector)]);
 await f.saveAs(dir+output);console.log('download',f.suggestedFilename(),output);await page.waitForTimeout(60);return dir+output;
}
async function paint(a,y=39,Y=25){
 const r=await a.page.locator('#canvas_minipaint').boundingBox();
 await a.drag(r.x+13,r.y+y,r.x+r.width-14,r.y+Y,15);await a.page.waitForTimeout(70);
}
async function toggle(a,id){
 const {tap,mobile,page}=a;
 if(mobile){await tap('#mobile_menu_button');await page.waitForTimeout(240);}
 await tap('.visibility[data-id="'+id+'"]');await page.waitForTimeout(50);await a.shot('layer-state');
 if(mobile){await tap('#mobile_menu_button');await page.waitForTimeout(240)}
}
async function show(a){await a.tap('#proof-open');await a.page.waitForSelector('#proof[open]');await a.page.waitForTimeout(70)}
async function exit(a){
 if(!a.mobile)await a.page.keyboard.press('Escape');else await a.tap('#proof-edit');
 await a.page.waitForSelector('#proof[open]',{state:'detached'});await a.page.waitForTimeout(40);
}
const setView=(a,m)=>a.tap('[data-mode="'+m+'"]');
async function checkBoth(a,before,after){
 await setView(a,'before');assert.ok(await view(a.page)===before,'full Before');
 await setView(a,'after');assert.ok(await view(a.page)===after,'full After');
 await setView(a,'split');
}
async function move(a,fraction,cancel=false){
 const r=await a.page.locator('#proof-bitmap').boundingBox(); const g=await a.page.locator('#proof-grip').boundingBox();
 await a.drag(g.x+g.width/2,g.y+g.height/2,r.x+r.width*fraction,g.y+g.height/2,12,cancel);
 if(cancel)await a.page.waitForTimeout(80);
 const x=await position(a);const intended=Math.round(240*fraction);
 console.log('drag',JSON.stringify({cancel,intended,observed:x,rect:r}));
 if(!cancel)assert.ok(Math.abs(x-intended)<=1);
 return x;
}
async function position(a){return Number(await a.page.locator('#proof-divider').getAttribute('aria-valuenow'))}
async function snapshot(a){const {focus,...object}=await a.info();return [object,await doc(a.page)]}
async function checkReopen(a,before,after,x){
 await show(a);assert.equal(await position(a),x);await checkBoth(a,before,after);await exit(a);
}
async function run(open,w){
 let a=await open(w),{page,pick,tap,menu,shot,mobile,info}=a;
 page.on('console',m=>{if(m.type()==='log')console.log('page',m.text())});await page.evaluate(()=>{for(const ev of ['touchstart','touchend','click'])document.addEventListener(ev,e=>console.log(ev,e.target.id,e.target.tagName),true)});const result={w,checks:[]};results.push(result);
 const pass=(step,detail=true)=>{result.checks.push({step,detail});console.log(w,'PASS',step,JSON.stringify(detail))};
 try{
 await pick('input/fixtures/harbor-draft.json');
 const initial=await info();
 assert.deepEqual(initial.size,[w,({320:480,390:640,1440:900})[w]]);
 assert.deepEqual(initial.art,[240,160]);assert.equal(initial.selected,3);assert.equal(initial.layers.length,2);
 pass('File chooser opens layered draft',initial);await shot('opened');
 // A second edit precedes pinning.
 await paint(a,110,139);const pinState=await snapshot(a);const before=await art(page);
 await native(a,'Export',w+'-before.png');
 await tap('#proof-open');assert.equal(await page.locator('#proof-open').innerText(),'Compare');
 assert.deepEqual(await snapshot(a),pinState);
 await shot('pin');
 await paint(a);const after=await art(page);assert.notEqual(after===before,true);
 const changed=await snapshot(a);assert.equal(changed[0].history[0],pinState[0].history[0]+1);
 pass('Pin after a stroke, then paint again',changed[0]);await shot('editor');
 await show(a);await checkBoth(a,before,after);
 if(!mobile){
  await tap('[data-mode=split]');await page.keyboard.press('ArrowRight');assert.equal(await position(a),121);
  await page.keyboard.press('Home');assert.equal(await position(a),0);
  await page.keyboard.press('End');assert.equal(await position(a),240);
  await page.keyboard.press('PageDown');assert.equal(await position(a),216);
  await page.keyboard.press('Control+z');assert.deepEqual(await snapshot(a),changed);
  pass('Keyboard arrows, Home, End, PageDown and history isolation');
 }else {assert.equal(await move(a,.17,true),120);pass('Touch cancellation rolls back');}
 await move(a,.22);const x=await move(a,.693);result.x=x;await shot('proof-final');
 pass('Full views and drag',x);
 const proofImage=await view(page);saveFrame(w+'-screen.png',proofImage);
 await download(a,'#proof-export',w+'-proof.png');await download(a,'#proof-save',w+'-project.json');
 await exit(a);assert.deepEqual(await snapshot(a),changed);
 pass('Return preserved native JSON, active tool/layer and history');
 await native(a,'Export',w+'-after.png');await native(a,'Save As',w+'-save-as.json');
 assert.deepEqual(JSON.parse(fs.readFileSync(dir+w+'-project.json')),JSON.parse(fs.readFileSync(dir+w+'-save-as.json')));
 pass('File > Save As and Save project agree');
 if(mobile)await tap('#undo_button');else await page.keyboard.press('Control+z');await page.waitForTimeout(100);
 assert.ok(await art(page)===before,'undo matches before');await checkReopen(a,before,before,x);pass('Undo survives review');
 if(mobile){await menu('Edit');await menu('Redo')}else await page.keyboard.press('Control+y');
 await page.waitForTimeout(90);assert.ok(await art(page)===after,'redo matches after');await checkReopen(a,before,after,x);pass('Redo survives review');
 await toggle(a,changed[0].selected);const noLayer=await art(page);assert.ok(noLayer!==after);await checkReopen(a,before,noLayer,x);
 await toggle(a,changed[0].selected);assert.ok(await art(page)===after);await checkReopen(a,before,after,x);pass('Hide and show update only After');
 await a.context.close();
 a=await open(w);await a.pick(dir+w+'-project.json');
 assert.deepEqual(await doc(a.page),changed[1]);
 assert.ok(await art(a.page)===after);
 await show(a);assert.equal(await position(a),x);assert.ok(await view(a.page)===proofImage);
 await a.shot('restored');await checkBoth(a,before,after);await exit(a);
 pass('First empty context restores all layers, active ID, before, after and split',await a.info());
 await paint(a,58,54);const again=await art(a.page);assert.ok(again!==after);await checkReopen(a,before,again,x);
 await native(a,'Save As',w+'-edited.json');const revised=await doc(a.page);await a.context.close();
 a=await open(w);await a.pick(dir+w+'-edited.json');assert.deepEqual(await doc(a.page),revised);
 assert.ok(await art(a.page)===again);await checkReopen(a,before,again,x);
 pass('Second empty context reopens continued work from File > Save As',await a.info());
 await show(a);await a.tap('#proof-replace');await a.shot('replace');await a.tap('#proof-confirm [value=cancel]');await a.page.waitForTimeout(60);await checkBoth(a,before,again);
 await a.tap('#proof-replace');await a.tap('#proof-confirm [value=replace]');await a.page.waitForTimeout(60);await checkBoth(a,again,again);assert.equal(await position(a),x);await exit(a);
 await paint(a,94,90);const last=await art(a.page);assert.ok(last!==again);await checkReopen(a,again,last,x);pass('Replace, cancel, repin, paint again');
 await a.context.close();a=await open(w,true);await a.pick(dir+w+'-save-as.json');assert.deepEqual(await doc(a.page),changed[1]);assert.ok(await art(a.page)===after);await a.shot('original-reopen');await paint(a,63,61);assert.ok(await art(a.page)!==after);pass('Unmodified editor reopened, retained layers and accepted new paint');
 result.ok=true;
 }catch(error){console.log('FAIL',w,limit(error.stack));result.error=limit(error.stack);await a.shot('failure');console.log(await a.info())}
 finally{await a.context.close();fs.writeFileSync(dir+'journey.json',JSON.stringify(results,null,2))}
}
host(async open=>{for(const width of [390,320,1440])await run(open,width)})
