'use strict';
const {launch,names,ui,snap,write,start,cfg,fs,dir,root,path,place,fixture,specs,group}=require('./base.cjs');
const {goTab,setPosition,fields,data,action}=require('./visual.cjs'),{screen,drag}=require('./drag.cjs'),{isDeepStrictEqual:eq}=require('node:util');
const map=(p,id)=>p.locator('[role="group"][aria-label$=" layout"] :is(button,g)[aria-label*="'+id+'"]').first();
const mix=(load,id,ch)=>({...load,pieces:load.pieces.map(p=>p.id===id?{...p,...ch}:p)});
const subset=d=>Object.fromEntries(Object.keys(fixture).map(k=>[k,d[k]]));
const get=(d,id='P01')=>d.pieces.find(p=>p.id===id);
const placeOf=({x,y,shelfId})=>({shelfId,x,y});
const pretty=d=>{const {shelfId,x,y}=get(d);return shelfId+' ('+x+','+y+')'};
const cases={overlap:{piece:'P01',shelfId:'S2',x:30,y:30},bounds:{piece:'P01',shelfId:'S1',x:360,y:20},height:{piece:'P02',shelfId:'S1',x:200,y:20},edge:{piece:'P01',shelfId:'S1',x:70,y:135},correct:{piece:'P01',shelfId:'S2',x:20,y:190},next:{piece:'P01',shelfId:'S2',x:21,y:191},corner:{piece:'P01',shelfId:'S2',x:300,y:240}};
const note='Bisque "Morrow" — 托盤\n底部留白 < 2 mm & check “A”\n末行。';
const oldNote='Saved "before"\n保留原有燒製說明';
const correct=mix(fixture,'P01',placeOf(cases.correct));
const noteLoad=mix(correct,'P03',{note});
const empty={...fixture,title:'Empty test',pieces:[]};
const old=mix(fixture,'P04',{note:oldNote});
const afterNext=mix(noteLoad,'P01',placeOf(cases.next));
const within=(n,a,b)=>n>=a && n<=b;
function geometry(d){
 const issues=[],edges=[];
 for(const p of d.pieces){
 const s=d.shelves.find(e=>e.id===p.shelfId);
 if(!s){issues.push([p.id,'shelf']);continue}
 if(![p.x,p.x+p.width].every(v=>within(v,0,s.width))||![p.y,p.y+p.depth].every(v=>within(v,0,s.depth)))issues.push([p.id,'bounds']);
 if(p.height>s.clearance)issues.push([p.id,'height']);
 for(const q of d.pieces.filter(e=>e.id>p.id&&e.shelfId===p.shelfId)){
 const span=(a,b,lenA,lenB)=>Math.min(a+lenA,b+lenB)-Math.max(a,b);
 const w=span(q.x,p.x,q.width,p.width),h=span(q.y,p.y,q.depth,p.depth);
 if(w>0&&h>0)issues.push([p.id,'overlap',q.id,w,h]);
 if((w===0&&h>=0)||(h===0&&w>=0))edges.push([p.id,q.id,w,h])
 }}
 return {issues,edges}
}
function valid(d,ref){return eq(subset(d),ref)&&!geometry(d).issues.length}
const apply=(p,c,trace=[],touch=false)=>setPosition(p,{x:c.x,y:c.y,s:c.shelfId,trace,touch});
async function readBoard(p,ref){
 const actual=await p.evaluate(()=>{
  const collect=el=>{const b=el.getBoundingClientRect();return [b.x,b.y,b.width,b.height]};
  return [...document.querySelectorAll('[role="group"][aria-label$=" layout"]')].map(b=>({label:b.getAttribute('aria-label'),rect:collect(b),pieces:[...b.querySelectorAll('button[aria-label],g[aria-label]')].map(e=>({id:e.getAttribute('aria-label').match(/P0\d/)?.[0],rect:collect(e.querySelector('rect.base')||e)})).filter(e=>e.id&&e.rect[2])}))
 });
 const deltas=[];
 for(const s of ref.shelves){
 const board=actual.find(b=>b.label===s.name+' layout');
 if(!board){deltas.push({id:s.id,problem:'board missing'});continue}
 const [ox,oy,w,h]=board.rect;
 if(Math.abs(w/s.width-h/s.depth)>0.01)deltas.push({id:s.id,problem:'aspect'});
 if(board.pieces.length!==ref.pieces.filter(p=>p.shelfId===s.id).length)deltas.push({id:s.id,problem:'count'});
 for(const piece of ref.pieces.filter(e=>e.shelfId===s.id)){
 const box=board.pieces.find(q=>q.id===piece.id)?.rect;
 const expected=[ox+w*piece.x/s.width,oy+h*piece.y/s.depth,w*piece.width/s.width,h*piece.depth/s.depth];
 deltas.push({id:piece.id,expected,box,error:box?Math.max(...box.map((v,i)=>Math.abs(v-expected[i]))):Infinity});
 }}
 const text=await p.locator('body').innerText();
 const numbers=text.match(/\d+/g)||[];
 return {actual,deltas,match:deltas.length===ref.pieces.length&&deltas.every(x=>x.error<=1.35),heights:ref.pieces.map(q=>[q.id,q.height,numbers.includes(String(q.height))]),text}
}
async function download(p,name,touch=false){
 const [d]=await Promise.all([p.waitForEvent('download',{timeout:3500}),touch?p.locator('#download').tap():p.locator('#download').click()]);
 await d.saveAs(place(name));return JSON.parse(fs.readFileSync(place(name),'utf8'))
}
async function open(p,file,touch=false){
 const open=p.locator('button#open,button#open-load').first();
 const [chooser]=await Promise.all([p.waitForEvent('filechooser'),touch?open.tap():open.click()]);
 await chooser.setFiles(file);await p.waitForTimeout(170)
}
async function edit(p,id,value,cancel=false){
 await p.locator('button[data-note="'+id+'"]').first().click();const field=p.locator('#note textarea');
 const before=await field.inputValue();await field.fill(value);
 await p.locator(cancel?'#note button[value="cancel"],#cancel':'#note button[value="save"]').first().click();await p.waitForTimeout(100);return before
}
async function undo(p,touch=false){const control=p.locator('#undo');if(await control.isDisabled())return false;
 if(touch)await control.tap();else await control.press('Enter');await p.waitForTimeout(200);return true}
const storage=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('ceramic-shelves-v1')));
async function reopen(p){await p.reload();await p.waitForTimeout(180)}
async function positionInfo(p){
 const form=await action(p).boundingBox();
 return p.evaluate(form=>{const norm=e=>{const b=e.getBoundingClientRect(),cs=getComputedStyle(e);let vis=b.width>1&&b.height>1&&b.bottom<=innerHeight+1&&b.top>=-1&&b.left>=-1&&b.right<=innerWidth+1&&cs.visibility==='visible';return {id:e.id||e.className,text:e.innerText?.trim(),y:b.y,height:b.height,visible:vis,gap:Math.max(b.y-form.y-form.height,form.y-b.bottom,0)}};
 return {form,messages:[...document.querySelectorAll('[role=status],[role=alert],.feedback,.readout,.board-msg,.shelf-status,#hint')].map(norm).filter(x=>x.text),scroll:scrollY,text:document.body.innerText}},form)
}
async function controlReadout(p){
 return p.evaluate(()=>[...document.querySelectorAll('#x,#y,select')].filter(el=>el.offsetWidth).map(el=>{
 const cs=getComputedStyle(el), b=el.getBoundingClientRect();
 const c=document.createElement('canvas').getContext('2d');c.font=[cs.fontWeight,cs.fontSize,cs.fontFamily].join(' ');
 let t=el.selectedOptions?.[0]?.textContent||el.value;
 let inner=el.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
 return {id:el.id,t,value:el.value,x:b.x,y:b.y,width:b.width,height:b.height,size:cs.fontSize,inner,needed:c.measureText(t).width,pageWidth:document.documentElement.scrollWidth,viewport:innerWidth}
 }))
}
async function test(b,a){
 const out={alias:a,steps:{},errors:[]},prefix='runs/'+a+'/', save=()=>write(prefix+'record.json',out), d=(p,s,t=false)=>download(p,prefix+s+'.json',t),shot=(p,s)=>snap(p,prefix+s+'.png');
 let p;
 const newPage=async(w=1440,h=900)=>{if(p)await p.context().close();p=await start(b,a,w,h);p.on('pageerror',e=>out.errors.push({page:e.message}));return p};
 async function run(k,fn){const z=out.steps[k]={};try{await fn(z);console.log(a,k,z.ok,z.detail||'')}catch(err){z.error=err.stack;out.errors.push({step:k,reason:err.message});console.log(a,k,'ERROR',err.message.slice(0,280));if(p)await shot(p,k+'-adapter-error').catch(()=>{})}save()}
 await run('fixture',async z=>{
 await newPage();const load=await d(p,'initial');z.ref=geometry(load);z.screen=await readBoard(p,fixture);z.originals=valid(load,fixture);
 z.ok=z.originals&&z.screen.match&&z.screen.heights.every(h=>h[2]);z.detail=JSON.stringify(z.screen.deltas.map(o=>[o.id,o.error?.toFixed(2),o.problem]));
 });
 await run('keyboard',async z=>{
 await newPage();z.trace=[];await apply(p,cases.correct,z.trace);z.focus=await p.evaluate(()=>document.activeElement.innerText?.slice(0,70));await shot(p,'keyboard');const moved=await d(p,'moved');
 z.board=await readBoard(p,correct);z.geometry=geometry(moved);z.position=pretty(moved);z.keystrokes=['Tab → Shelf','End','Tab → X (20)','Tab → Y','Ctrl+A','1 9 0','Tab → submit','Enter'];z.browser=await storage(p);
 z.saved=eq(subset(z.browser),correct);z.data=valid(moved,correct);z.ok=z.data&&z.board.match;z.detail=[z.position,z.saved,z.data,z.board.match].join(' ')
 });
 await run('undo',async z=>{
 await reopen(p);const r=await d(p,'reopened');z.reopened=valid(r,correct);await shot(p,'reopened');
 z.enabled=await undo(p);const u=await d(p,'undo');z.afterUndo=valid(u,fixture);z.board=await readBoard(p,fixture);await shot(p,'undo');
 await reopen(p);const u2=await d(p,'undo-reopened');z.persisted=valid(u2,fixture);z.ok=z.reopened&&z.enabled&&z.afterUndo&&z.persisted&&z.board.match
 });
 for(const k of ['overlap','bounds','height','edge'])await run(k,async z=>{
 const c=cases[k];z.input=c;const wanted=mix(fixture,c.piece,placeOf(c));z.reference=geometry(wanted);await newPage();
 if(c.piece!=='P01')await map(p,c.piece).click();z.before=await storage(p);z.trace=[];await apply(p,c,z.trace);
 z.feedback=await positionInfo(p);await shot(p,k);z.after=await storage(p);
 const v=await d(p,k);z.screen=await readBoard(p,k==='edge'?wanted:fixture);z.validGeometry=geometry(v);
 if(k==='edge'){z.ok=z.reference.edges.length>0&&valid(v,wanted)&&z.screen.match;z.detail=pretty(v);return}
 const pattern={overlap:/overlap/i,height:/230.*160/,bounds:/outside/i}[k];
 z.unchanged=eq(z.before,z.after)&&eq(v,JSON.parse(fs.readFileSync(place(prefix+'initial.json'),'utf8')));
 z.message=z.feedback.messages.find(m=>pattern.test(m.text)&&m.visible&&m.gap<180);
 z.ok=z.unchanged&&!!z.message&&z.screen.match;z.detail=[z.unchanged,z.message?.text||'NO MESSAGE',z.screen.match].join(' ')
 });
 await run('note',async z=>{
 await newPage();await apply(p,cases.correct);z.cancelBefore=await edit(p,'P03','Cancelled',true);const unchanged=await d(p,'cancel');
 z.editorBefore=await edit(p,'P03',note);const v=await d(p,'handoff');await reopen(p);const u=await d(p,'saved-note');
 await p.locator('button[data-note="P03"]').first().click();z.editorReopened=await p.locator('#note textarea').inputValue();await shot(p,'note-reopened');await p.keyboard.press('Escape');
 z.cancel=valid(unchanged,correct);z.preserved=z.editorBefore===get(fixture,'P03').note&&z.editorReopened===note;
 z.ok=z.cancel&&z.preserved&&valid(v,noteLoad)&&valid(u,noteLoad);z.detail=JSON.stringify(get(v,'P03').note)
 });
 await run('transfer',async z=>{
 await newPage(390,844);z.fresh=await storage(p);await open(p,place(prefix+'handoff.json'),true);
 const received=await d(p,'received',true);z.accepted=valid(received,noteLoad);z.board=await readBoard(p,noteLoad);await shot(p,'received');
 await reopen(p);z.persisted=valid(await d(p,'received-reopened',true),noteLoad);z.enabled=await undo(p,true);const u=await d(p,'import-undo1',true);
 z.firstResult=valid(u,correct)?'note':valid(u,mix(fixture,'P03',{note}))?'move':'unexpected';
 if(z.firstResult==='note'){await undo(p,true);z.moveUndo=valid(await d(p,'import-undo2',true),fixture)}
 else z.moveUndo=z.firstResult==='move';
 await open(p,place(prefix+'handoff.json'),true);
 await map(p,'P01').tap();await p.waitForTimeout(460);
 await apply(p,cases.next,[],true);await shot(p,'continued');
 const next=await d(p,'continued',true);z.next=valid(next,afterNext);await reopen(p);z.nextReload=valid(await d(p,'continued-reopened',true),afterNext);
 await undo(p,true);z.continuedUndo=valid(await d(p,'continued-undo',true),noteLoad);
 z.ok=z.fresh===null&&z.accepted&&z.board.match&&z.persisted&&z.enabled&&z.moveUndo&&z.next&&z.nextReload&&z.continuedUndo;
 z.detail=[z.firstResult,z.moveUndo,z.next,z.nextReload,z.continuedUndo].join(' ')
 });
 await run('original',async z=>{
 await newPage();const {pathToFileURL}=require('node:url');const dest=p.url();
 await p.goto(pathToFileURL(path.join(root,'original/index.html')).href);
 await edit(p,'P04',oldNote);z.legacyState=await storage(p);await d(p,'old-export');await p.goto(dest);await p.waitForTimeout(140);z.loaded=valid(await d(p,'before-import'),old);
 await open(p,path.join(root,'original/load.json'));z.opened=valid(await d(p,'original'),fixture);
 await edit(p,'P04',oldNote);await reopen(p);z.edited=valid(await d(p,'old-note'),old);await shot(p,'old-note');
 await open(p,place('inputs/empty.json'));await reopen(p);z.emptyUI=await data(p);z.emptyLoaded=valid(await d(p,'empty'),empty);await shot(p,'empty');
 await open(p,place(prefix+'old-export.json'));await reopen(p);z.restored=valid(await d(p,'restored'),old);z.restoredUI=await readBoard(p,old);
 z.ok=z.loaded&&z.opened&&z.edited&&z.emptyLoaded&&z.restored&&z.restoredUI.match;
 z.detail=[z.loaded,z.opened,z.edited,z.emptyLoaded,z.restored,z.restoredUI.match].join(' ')
 });
 await run('touch',async z=>{
 await newPage(320,480);await (await screen(p,'P03')).tap();await p.waitForTimeout(360);z.selected=(await p.locator('#x').inputValue())==='190'&&(await p.locator('#y').inputValue())==='135';await shot(p,'selected');
 const tile=await screen(p,'P01');z.rect=await tile.boundingBox();z.path=await drag(p,z.rect);await shot(p,'drag');
 const f=await d(p,'drag',true),target=get(f);z.location=pretty(f);z.board=await readBoard(p,f);
 z.drag=Math.abs(target.x-28)<=3&&Math.abs(target.y-125)<=3&&target.shelfId==='S1'&&valid(f,mix(fixture,'P01',placeOf(target)))&&z.board.match;
 await reopen(p);z.undo=await undo(p,true)&&valid(await d(p,'drag-undo',true),fixture);
 z.ok=z.selected&&z.drag&&z.undo;z.detail=[z.location,z.selected,z.drag,z.undo].join(' ')
 });
 await run('pointer',async z=>{
 await newPage();const source=await map(p,'P01').boundingBox(),dest=await p.getByRole('group',{name:'Upper shelf layout'}).boundingBox();
 const x=source.x+source.width/2,y=source.y+source.height/2,x2=dest.x+dest.width*80/420,y2=dest.y+dest.height*250/360;
 z.vector={x,y,x2,y2};await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x2,y2,{steps:24});await p.waitForTimeout(80);await p.mouse.up();await p.waitForTimeout(280);
 await shot(p,'pointer');const m=await d(p,'pointer'),t=get(m);z.location=pretty(m);z.geometry=geometry(m);z.board=await readBoard(p,m);
 z.ok=t.shelfId==='S2'&&Math.abs(t.x-20)<=2&&Math.abs(t.y-190)<=2&&valid(m,mix(fixture,'P01',placeOf(t)))&&z.board.match;z.detail=z.location
 });
 await run('phone',async z=>{
 z.sizes=[];
 for(const [w,h] of cfg.viewports.slice(1)){
 await newPage(w,h);const r={w,h};z.sizes.push(r);r.base=await readBoard(p,fixture);
 await map(p,'P01').tap();await p.waitForTimeout(460);await apply(p,cases.corner,[],true);await p.waitForTimeout(350);
 const s='mobile-'+w+'x'+h;await shot(p,s+'-after');
 await p.locator('#x').evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(210);r.fields=await controlReadout(p);await shot(p,s+'-form');
 const t=mix(fixture,'P01',placeOf(cases.corner));const live=await d(p,s,true);r.corner=valid(live,t);r.geometry=geometry(live);
 r.changed=await readBoard(p,t);
 r.ok=r.base.match&&r.changed.match&&r.corner&&r.fields.every(f=>f.viewport===f.pageWidth&&f.x>=-0.5&&f.x+f.width<=f.viewport+0.5&&(!['x','y'].includes(f.id)||f.inner>=f.needed));
 }
 z.ok=z.sizes.every(s=>s.ok);z.detail=z.sizes.map(s=>s.ok?'OK':[s.w,s.h,s.base.match,s.changed.match,s.corner].join('/')).join(' ')
 });
 if(p)await p.context().close();save()
}
(async()=>{const b=await launch();try{
 write('inputs/empty.json',empty);write('inputs/cases.json',{fixture,note,oldNote,cases,reference:Object.fromEntries(Object.entries(cases).map(([k,c])=>[k,geometry(mix(fixture,c.piece,placeOf(c)))]))});
 const requested=process.argv.slice(2);
 for(const a of names){if(!requested.length||requested.includes(a))await test(b,a)}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})

