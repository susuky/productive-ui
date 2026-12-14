const {run,fs,assert}=require('./host.cjs');
const mark=process.argv[2]||'one';
async function png(page,path) {
 const raw=fs.readFileSync(path).toString('base64');
 return page.evaluate(async s=>{
  const img=new Image();img.src='data:image/png;base64,'+s;await img.decode();
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
  c.getContext('2d').drawImage(img,0,0);return [c.width,c.height,Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)];
 },raw);
}
async function pixels(page,id){
 return page.evaluate(id=>{
  const c=id?document.getElementById(id):FileSave.build_save_canvas('PNG','All').canvas;
  return Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)
 },id)
}
async function captureDownload(p,action){
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:4200}),action()]);
 const file='output/'+mark+'-'+p.viewportSize().width+'-'+d.suggestedFilename();
 await d.saveAs(file);return file
}
async function nativeOpen(t,file){
 await t.tap(t.p.getByText('File',{exact:true}));await t.tap(t.p.getByText('Open',{exact:true}).locator('visible=true').first());
 await t.choose(()=>t.tap(t.p.getByText('Open File',{exact:true})),file)
}
async function modalAction(t,label){
 await t.tap(t.p.getByText('File',{exact:true}));await t.tap(t.p.getByText(label,{exact:true}));
 await t.p.waitForTimeout(240);await t.shot(mark+label.replaceAll(' ',''));
 return captureDownload(t.p,()=>t.tap(t.p.locator('#popups').getByText('Ok',{exact:true})))
}
function eq(a,b,label){
 if(a.length!==b.length)throw Error(label+' lengths '+a.length+' '+b.length);
 const count=a.reduce((n,v,i)=>n+(v!==b[i]),0);
 assert.equal(count,0,label+' expected equal channels');console.log(label+' matched',a.length,'channels')
}
function diff(a,b,label){assert(a.some((v,i)=>v!==b[i]),'expected different '+label);console.log(label+' different')}
async function check(make,w){
 const phone=w!==1440;
 let t=await make(w);let {p,choose,record,shot,drag,tap,context,errors}=t;
 try{
 await shot(mark+'-start');
 const file=w===390?'input/fixtures/harbor.png':'input/fixtures/harbor-draft.json';
 if(!phone){
  await p.keyboard.press('Tab');console.log('Tab into',await p.evaluate(()=>document.activeElement.id));
  await p.keyboard.press('Tab');console.log('Tab into',await p.evaluate(()=>document.activeElement.id));
  await choose(()=>p.keyboard.press('Enter'),file);
 }else await choose(()=>tap('#proof-open'),file);
 const initial=await record();assert.deepEqual(initial.canvas,[240,160]);
 await shot(mark+'-loaded');
 const pinned=await pixels(p);
 if(phone) await tap('#proof-toggle');
 else{await p.keyboard.press('Tab');console.log('Tab into',await p.evaluate(()=>document.activeElement.id));await p.keyboard.press('Enter')}
 await p.locator('#proof-toggle.pinned').waitFor({timeout:1400});assert.deepEqual(await record(),initial);
 await shot(mark+'-pinned');
 if(phone)await p.waitForTimeout(100);
 const {rect}=initial;
 await drag(rect.x+22,rect.y+50,rect.x+220,rect.y+50);
 const painted=await record(),now=await pixels(p);diff(pinned,now,'paint');console.log(painted);
 const originalJSON=await p.evaluate(()=>FileSave.export_as_json());
 await tap('#proof-toggle');await p.waitForTimeout(120);await shot(mark+'-split');
 await tap('[data-view="before"]');eq(pinned,await pixels(p,'proof-image'),'full before');await shot(mark+'-before');
 await tap('[data-view="after"]');eq(now,await pixels(p,'proof-image'),'full after');
 await tap('[data-view="split"]');const s=p.locator('#proof-slider'),b=await s.boundingBox();
 console.log('slider box',b);assert(b.width>=210);
 await drag(b.x+b.width/2,b.y+b.height/2,b.x+b.width*.7,b.y+b.height/2);
 const val=async()=>Number(await s.getAttribute('aria-valuenow'));
 console.log('dragged to column',await val());assert(Math.abs(await val()-168)<2);
 if(phone)await tap('#proof-left');else await p.keyboard.press('ArrowLeft');
 const x=await val();console.log('nudged to',x);assert(Math.abs(x-167)<=1);
 await shot(mark+'-dragged');
 const expected=now.map((v,i)=>Math.floor(i/4)%240<x?pinned[i]:v);
 eq(expected,await pixels(p,'proof-image'),'split');
 await tap('#proof-repin');await shot(mark+'-replace');await tap('#proof-cancel');assert.equal(await val(),x);
 const split=await captureDownload(p,()=>tap('#proof-export'));
 const [width,height,splitPixels]=await png(p,split);assert.deepEqual([width,height],[240,160]);eq(expected,splitPixels,'split PNG');
 const project=await captureDownload(p,()=>tap('#proof-save'));
 const saved=JSON.parse(fs.readFileSync(project,'utf-8'));let old=JSON.parse(originalJSON);
 assert.equal(saved.comparison.split,x/240);
 old.comparison.split=x/240;assert.deepEqual(saved,old);console.log('project and history preserved');
 if(!phone)await p.keyboard.press('Escape');else await tap('#proof-edit');
 await p.waitForTimeout(180);assert.deepEqual(await record(),painted);
 console.log('focus return',await p.evaluate(()=>document.activeElement.id));
 const inspect=async(label,expected)=>{
  await p.waitForTimeout(200);const state=await record();
  await tap('#proof-toggle');assert.equal(await val(),x);await tap('[data-view="after"]');
  eq(expected,await pixels(p,'proof-image'),label);
  await tap('#proof-edit');await p.waitForTimeout(140);assert.deepEqual(await record(),state)
 };
 if(phone)await tap('#undo_button');else await p.keyboard.press('Control+z');
 await inspect('undo',pinned);
 if(phone){await tap(p.getByText('Edit',{exact:true}).first());await tap(p.getByText('Redo',{exact:true}))}
 else await p.keyboard.press('Control+y');
 await inspect('redo',now);
 if(phone)await tap('#mobile_menu_button');
 await p.waitForTimeout(280);await shot(mark+'-layers');
 await tap('#layers button.visibility >> nth=0');
 if(phone)await tap('#mobile_menu_button');
 await inspect('hide layer',pinned);
 if(phone)await tap('#mobile_menu_button');
 await tap('#layers button.visibility >> nth=0');
 if(phone)await tap('#mobile_menu_button');
 await inspect('show layer',now);
 const exported=await modalAction(t,'Export');eq((await png(p,exported))[2],now,'native export');
 const savedAs=await modalAction(t,'Save As');assert.equal(JSON.parse(fs.readFileSync(savedAs)).comparison.split,x/240);
 console.log('native Save As JSON saved',savedAs);assert.deepEqual(errors,[]);await context.close();
 t=await make(w);({p,choose,record,shot,drag,tap,context,errors}=t);
 await nativeOpen(t,project);
 await shot(mark+'-fresh');
 const fresh=await record();console.log('fresh',fresh);assert.deepEqual(fresh.layers,painted.layers);assert.equal(fresh.active,painted.active);
 eq(now,await pixels(p),'fresh browser project');
 await tap('#proof-toggle');const restored=Number(await p.locator('#proof-slider').getAttribute('aria-valuenow'));assert.equal(x,restored);
 eq(expected,await pixels(p,'proof-image'),'restored split');
 await tap('#proof-edit');await drag(rect.x+16,rect.y+116,rect.x+216,rect.y+116);
 const edited=await pixels(p);diff(now,edited,'fresh edit');
 await tap('#proof-toggle');await tap('[data-view=before]');eq(pinned,await pixels(p,'proof-image'),'fresh pin');await tap('[data-view=after]');eq(edited,await pixels(p,'proof-image'),'fresh edit visible');
 await tap('#proof-repin');await tap('#proof-replace');
 await tap('#proof-toggle');await tap('[data-view=before]');eq(edited,await pixels(p,'proof-image'),'repin');
 assert.deepEqual(errors,[]);await context.close();
 t=await make(w,'input/product');({p,context,errors,shot}=t);await nativeOpen(t,savedAs);
 eq(now,await pixels(p),'original miniPaint opened native JSON');assert.deepEqual((await t.record()).layers,painted.layers);
 await shot(mark+'-ordinary');assert.deepEqual(errors,[]);console.log('PASS',w)
 }catch(e){console.log('FAIL',w,e.message.slice(0,750),e.stack?.split('\n').slice(-5).join('\n'));await shot(mark+'-failed')}
 finally{await context.close()}
}
run(async make=>{for(const w of [320,1440,390])await check(make,w)}).catch(console.error);
