const {fs,path,server,chromium,start}=require('./server.cjs'),assert=require('node:assert/strict')
const folder=process.argv[2]||'proof'
if(!/^[a-zA-Z0-9-]+$/.test(folder))throw new Error('use a new output directory')
fs.mkdirSync(folder)
const file=n=>path.join(folder,n)
const json=(name,obj)=>fs.writeFileSync(file(name+'.json'),JSON.stringify(obj,null,2)+'\n')
let trial='',errors=[],checks=[],records=[],pages=[],url,browser,gold
const events=(action,data)=>fs.appendFileSync(file('events.jsonl'),JSON.stringify({trial,action,data})+'\n')
const verify=(name,actual,expected)=>{let ok=true;try{assert.deepStrictEqual(actual,expected)}catch{ok=false;errors.push({trial,name,actual,expected});console.log('DIFF',trial,name);json('errors',errors)}checks.push({trial,name,ok})}
const go=async(name,fn)=>{trial=name;pages=[];let count=errors.length,before=checks.length;
try{await fn()}catch(e){errors.push({trial,exception:String(e.stack)});console.log('ERROR',trial,String(e.stack).slice(0,400));json('errors',errors)}
if(errors.length>count){for(let i=0;i<pages.length;i++){let p=pages[i];if(p.isClosed())continue;try{await snap(p,'failure-'+i);json(trial+'-failure-'+i,{aria:await p.locator('body').ariaSnapshot(),state:await p.evaluate(()=>({...localStorage}))})}catch{}}}
for(const c of new Set(pages.map(p=>p.context())))await c.close().catch(()=>{})
records.push({trial,checks:checks.length-before,failed:errors.length-count});json('results',{records,checks,errors});console.log(JSON.stringify(records.at(-1)))}
const config=(w=1440,h=900)=>({viewport:{width:w,height:h},hasTouch:w<600,isMobile:w<600,locale:'en-US',acceptDownloads:true})
const page=async(ctx)=>{let p=await ctx.newPage();pages.push(p);p.setDefaultTimeout(3500)
p.on('dialog',d=>{events('dialog',d.message());d.accept()});p.on('pageerror',e=>errors.push({trial,pageerror:e.message}))
p.on('response',response=>{if(response.status()>=400)events('http',[response.url(),response.status()])})
await p.goto(url);await p.getByRole('region',{name:'Repair sessions',exact:true}).waitFor()
return p}
const btn=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const hit=async(p,element,keyboard=false)=>{if(keyboard){await element.focus();await p.keyboard.press('Enter')}else if(p.viewportSize().width<600)await element.tap();else await element.click()}
const press=(p,name,keyboard)=>hit(p,btn(p,name),keyboard)
const box=(p,name)=>p.getByRole('dialog').getByLabel(name,{exact:true})
const snap=async(p,stage)=>{await p.waitForTimeout(140);await p.screenshot({path:file(trial+'-'+stage+'.png'),animations:'disabled'});const info=await p.evaluate(()=>({w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,controls:[...document.querySelectorAll('dialog[open] button,dialog[open] input,dialog[open] textarea,dialog[open] summary')].map(x=>[x.ariaLabel||x.innerText||x.type,...['x','y','width','height'].map(k=>Math.round(x.getBoundingClientRect()[k]))]).filter(x=>x[3])}));events('dimensions',[stage,info]);verify(stage+' width fits',info.sw<=info.w,true)}
const menu=async p=>{if(!await btn(p,'Save workspace (.json)').isVisible())await hit(p,p.getByText('Files',{exact:true}))}
const download=async(p,stage)=>{await menu(p);const [d]=await Promise.all([p.waitForEvent('download'),press(p,'Save workspace (.json)')]);const target=trial+'-'+stage+'.json';await d.saveAs(file(target));events('download',[target,d.suggestedFilename()]);return JSON.parse(fs.readFileSync(file(target),'utf-8'))}
const undo=async p=>{await press(p,'Undo last change',p.viewportSize().width>=600);events('undo',pages.indexOf(p))}
const session=(list,id)=>list.find(s=>s.id===id)
const revised=(list,{id,patch})=>list.map(s=>s.id===id?{...s,...patch}:s)
const n=(id,notes)=>({kind:'note',id,patch:{notes}}),s=(id,patch)=>({kind:'shift',id,patch})
const field={start:'Starts',end:'Ends',station:'Workbench',notes:'Session notes'}
const launch=async(p,op,keyboard=false)=>{let {id,kind}=op,title=session(gold.sessions,id).title;
if(kind==='note'){let name='Edit notes for '+title;if(!await btn(p,name).isVisible())await press(p,'Notes for '+title);await press(p,name,keyboard)}
else {let edit='Edit '+title;await press(p,await btn(p,edit).isVisible()?edit:'Resume draft for '+title,keyboard)}
await p.getByRole('dialog').waitFor();events('open',[pages.indexOf(p),op]);}
const details=async p=>{if(!await box(p,'Workbench').isVisible())await hit(p,p.getByText('Session details & notes',{exact:true}))}
const edit=async(p,op)=>{events('write',[pages.indexOf(p),op]);if(op.kind==='note'){await box(p,'Handover notes').fill(op.patch.notes);return}
for(let [k,v] of Object.entries(op.patch)){
if(['station','notes'].includes(k))await details(p)
if(k==='volunteers'){for(let c of await p.getByRole('dialog').getByRole('checkbox').all()){let value=await c.inputValue();if(await c.isChecked()!==v.includes(value))await hit(p,c.locator('..'))}}
else await box(p,field[k]).fill(v)
}}
const submit=async(p,op,keyboard=false)=>{events('save',pages.indexOf(p));await press(p,op.kind==='note'?'Save note':'Save',keyboard);await p.getByRole('dialog').waitFor({state:'hidden'})}
const leave=async(p,op,action)=>{events('close',[pages.indexOf(p),action]);if(action==='Escape')await p.keyboard.press('Escape');else await press(p,action==='Discard'?'Discard':op.kind==='note'?'Close notes':'Close editor and keep draft');await p.getByRole('dialog').waitFor({state:'hidden'})}
const compare=(d,ops,label,empty=true)=>{let sessions=gold.sessions,history=[...gold.history];for(let op of ops){history.push(sessions);sessions=revised(sessions,op)}verify(label+' sessions',d.sessions,sessions);verify(label+' history',d.history,history);if(empty)verify(label+' drafts',[d.noteDrafts,d.sessionDrafts],[[],[]])}
async function initial(){let p=await page(await browser.newContext(config()));await snap(p,'home');gold=await download(p,'original');verify('six',gold.sessions.map(x=>x.id),['s1','s2','s3','s4','s5','s6']);verify('s4',[gold.sessions[3].volunteers,gold.sessions[3].notes],[['p4'],'Elliot will bring two clamps. Keep the oak stool for the 13:15 collection.']);verify('undo count',gold.history.length,1);verify('s4 history',[gold.history[0][3].volunteers,gold.history[0][3].notes],[[],'Wood glue, clamps and a selection of screws.']);await undo(p);let older=await download(p,'existing-undo');verify('actual preexisting undo',older.sessions,gold.history[0]);verify('history drained',older.history,[])}
async function pair(a,b,opening='both',size=[1440,900]){
let ctx=await browser.newContext(config(...size)),A=await page(ctx),B=await page(ctx)
await launch(A,a,true);if(opening!=='late')await launch(B,b)
await edit(A,a);if(opening==='both')await edit(B,b)
if(trial==='same-note-shift'){await snap(A,'A');await snap(B,'B')}
await submit(A,a,true)
if(opening==='late')await launch(B,b)
if(opening!=='both')await edit(B,b)
await submit(B,b)
let d=await download(A,'A-after-B');compare(d,[a,b],'older page')
let C=await page(ctx);if(['same-note-shift','diff-shift-note'].includes(trial))await snap(C,'reopened')
let r=await download(C,'C');compare(r,[a,b],'new page');for(let op of [a,b]){let val=session(r.sessions,op.id),card=C.getByRole('article').filter({has:C.getByRole('heading',{name:val.title,exact:true})});verify('card '+op.id,await card.count(),1);if(size[0]>600)verify('note text '+op.id,await btn(C,'Edit notes for '+val.title).textContent().then(x=>x.trim()),val.notes)}
await undo(A);let u=await download(A,'undo-1');compare(u,[a],'undo 1')
await undo(B);let v=await download(B,'undo-2');compare(v,[],'undo 2')
await undo(C);let orig=await download(C,'undo-3');verify('original undo',orig.sessions,gold.history[0]);verify('full history used',orig.history,[])
}
const N4=n('s4','Review 4 · 收件 13:22'), N1=n('s1','Bench 1 · 電表'), S4=s('s4',{start:'12:35'}), S1=s('s1',{end:'10:40'}), E4=s('s4',{end:'13:42'}), V4=s('s4',{volunteers:['p2','p4']})
async function matrix(){for(let row of [['diff-note-shift',N1,S4],['diff-shift-note',S4,N1],['same-note-shift',N4,S4],['same-shift-note',S4,N4],['notes',N4,N1],['shifts',S4,S1],['shifts-same',S4,E4],['shifts-volunteer',V4,S4],['shift-inline',S4,s('s4',{notes:'Inline 班次便箋'})],['late-note-shift',N4,S4,'late'],['late-shift-note',S4,N4,'late'],['late-different',N4,S1,'late'],['late-type',N4,S4,'typeLater'],['unsorted-volunteers',n('s2','Sewing kit.'),s('s2',{start:'10:05'})]]){let [name,...ops]=row;await go(name,()=>pair(...ops))}}


const notes5=n('s5','D5 | 留下綠色盒子 週日\nSecond line.'),notes4=n('s4','D4 | 椅子 × 2'),notes2=n('s2','D2 | 維修桌'),shift4=s('s4',{start:'12:36',end:'13:40',station:'北側 C4'}),shift3=s('s3',{start:'11:04',station:'Bikes A3'}),shift1=s('s1',{end:'10:26',station:'電器桌 A1'})
const draft=async(p,op,exit='Escape')=>{await launch(p,op);await edit(p,op);await leave(p,op,exit)}
const drafts=(d,expected,label)=>{for(let k of ['note','shift'])verify(label+' '+k+' drafts',Object.fromEntries(k==='note'?d.noteDrafts:d.sessionDrafts),Object.fromEntries(expected.filter(op=>op.kind===k).map(op=>[op.id,k==='note'?op.patch.notes:op.patch])))}
const checkpoint=async(p,stage,ops,planned)=>{const d=await download(p,stage);compare(d,ops,stage,false);drafts(d,planned,stage);return d}
const inspect=async(p,op,stage)=>{await launch(p,op)
for(let [k,v] of Object.entries(op.patch)){
if(op.kind==='shift'&&['station','notes'].includes(k))await details(p)
verify(stage+' '+op.kind+' '+op.id+' '+k,await box(p,op.kind==='note'?'Handover notes':field[k]).inputValue(),v)
}}
const memory=async p=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.includes('-drafts-')).map(([k,v])=>[k,JSON.parse(v)])))
async function restart(){
const userDataDir=fs.mkdtempSync(path.resolve(folder,'temporary-profile-'))
const restart=()=>chromium.launchPersistentContext(userDataDir,{...config(),headless:true})
let c
try{
 c=await restart()
 let A=await page(c),B=await page(c)
 await launch(A,shift4);await launch(B,shift1)
 await edit(A,shift4);await edit(B,shift1);await leave(B,shift1,'Escape');await leave(A,shift4,'x')
 await launch(A,notes4);await launch(B,notes5);await edit(B,notes5);await edit(A,notes4)
 await leave(A,notes4,'Escape');await leave(B,notes5,'x')
 let all=[shift4,shift1,notes4,notes5];await checkpoint(A,'before',[],all);await snap(A,'coexist');json('ui-arrays',await memory(A))
 await A.getByRole('link',{name:'Guide',exact:true}).click();events('navigated',A.url());await A.goBack();await checkpoint(A,'returned',[],all)
 await c.close();events('closed persistent browser',true)
 c=await restart();events('relaunched persistent browser',true)
 let R=await page(c);await snap(R,'restarted');await checkpoint(R,'after',[],all)
 for(let op of all){await inspect(R,op,'reopened');await leave(R,op,'Escape')}
 await inspect(R,notes4,'discard');await leave(R,notes4,'Discard')
 await checkpoint(R,'note-discarded',[],[shift4,shift1,notes5])
 await inspect(R,shift4,'retained');await leave(R,shift4,'Discard')
 await checkpoint(R,'shift-discarded',[],[shift1,notes5]);await R.reload()
 await checkpoint(R,'reload',[],[shift1,notes5])
 } finally {await c?.close().catch(()=>{});fs.rmSync(userDataDir,{recursive:true,force:true})}
}
async function legacy(){
let ctx=await browser.newContext(config()),A=await page(ctx),B=await page(ctx)
await launch(A,shift4);await launch(B,shift1);await edit(A,shift4);await leave(A,shift4,'x');await edit(B,shift1);await leave(B,shift1,'Escape')
await launch(A,notes4);await launch(B,notes5);await edit(A,notes4);await leave(A,notes4,'Escape');await edit(B,notes5);await leave(B,notes5,'x')
let data=await memory(B);json('legacy-ui-source',data);verify('two arrays',Object.values(data).map(arr=>arr.length),[2,2])
const entries=Object.entries(data).map(([name,value])=>({name,value:JSON.stringify(value)}))
await ctx.close()
let next=await browser.newContext({...config(),storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:entries}]}})
let L=await page(next),R=await page(next)
const old=[shift4,shift1,notes5,notes4]
await checkpoint(L,'migrated',[],old)
await launch(L,shift3);await launch(R,notes2);await edit(R,notes2);await edit(L,shift3);await leave(L,shift3,'x');await leave(R,notes2,'Escape')
await checkpoint(R,'combined',[],old.concat([shift3,notes2]))
await inspect(L,shift1,'retire');await inspect(R,notes5,'retire')
await leave(R,notes5,'Discard');await leave(L,shift1,'Discard');await checkpoint(L,'pruned',[],[shift4,notes4,shift3,notes2])
const C=await page(next);await checkpoint(C,'fresh',[],[shift4,notes4,shift3,notes2]);await snap(C,'fresh')
}
async function importWorkspace(p,filePath){
 await menu(p);const [chooser]=await Promise.all([p.waitForEvent('filechooser'),press(p,'Open workspace…')]);await chooser.setFiles(filePath)
 await btn(p,'Open workspace').waitFor();await snap(p,'confirm')
 await press(p,'Open workspace');await p.getByRole('dialog').waitFor({state:'hidden'});await p.waitForTimeout(100)
}
async function transfer(){
let c1=await browser.newContext(config(390,844)),a=await page(c1),b=await page(c1)
await launch(a,N1);await launch(b,S4);await edit(a,N1);await edit(b,S4);await submit(a,N1);await submit(b,S4)
await draft(b,shift3,'Escape');await draft(a,notes5,'x')
await a.getByRole('combobox').selectOption({label:'Elliot Green'});await press(a,/^Overlaps/);await press(a,'Notes for '+session(gold.sessions,'s4').title)
await snap(a,'original-view');let source=await checkpoint(a,'source',[N1,S4],[shift3,notes5]);verify('filtered input',source.view,{volunteer:'p4',overlapsOnly:true,openNotes:['s1','s5','s4']})
let c2=await browser.newContext(config(390,844)),r=await page(c2)
await importWorkspace(r,file('transfer-source.json'));await snap(r,'imported')
let landed=await checkpoint(r,'imported',[N1,S4],[shift3,notes5]);verify('view preserved',landed.view,source.view)
verify('UI filter',await r.getByRole('combobox').inputValue(),'p4');verify('UI overlaps',await r.getByRole('article').count(),2)
for(let id of ['s5','s4']){verify('UI notes expanded '+id,await btn(r,'Edit notes for '+session(gold.sessions,id).title).isVisible(),true)}
await inspect(r,notes5,'continue');const n5plus=n('s5',notes5.patch.notes+' 續寫');await edit(r,n5plus);await submit(r,n5plus)
await checkpoint(r,'note-saved',[N1,S4,n5plus],[shift3]);await undo(r);await checkpoint(r,'note-undone',[N1,S4],[shift3])
await r.getByRole('combobox').selectOption({label:'Everyone'});await press(r,/^Overlaps/)
verify('UI after clearing filters S1',await btn(r,'Edit notes for '+session(gold.sessions,'s1').title).isVisible(),true);await inspect(r,shift3,'continue');const s3plus=s('s3',{...shift3.patch,start:'11:09'});await edit(r,s3plus);await submit(r,s3plus)
await checkpoint(r,'shift-saved',[N1,S4,s3plus],[]);await undo(r);await checkpoint(r,'shift-undone',[N1,S4],[])
await undo(r);await checkpoint(r,'undo-2',[N1],[]);await undo(r);await checkpoint(r,'undo-3',[],[]);await undo(r)
let last=await download(r,'old-history');verify('old undo continued',last.sessions,gold.history[0]);verify('undo exhausted',last.history,[])
}
async function mobile(w,h){
let ctx=await browser.newContext(config(w,h)),p=await page(ctx);await snap(p,'home')
await launch(p,S4);await edit(p,S4);await snap(p,'time');await details(p);await box(p,'Workbench').fill('Table M4');await snap(p,'station');await leave(p,S4,'x')
const op=s('s4',{start:'12:35',station:'Table M4'});await inspect(p,op,'resume phone');await submit(p,op);await checkpoint(p,'posted',[op],[])
await launch(p,N1);await edit(p,N1);await snap(p,'note');await leave(p,N1,'Escape');await inspect(p,N1,'phone preserved');await leave(p,N1,'Discard');await checkpoint(p,'discarded',[op],[])
await launch(p,N4);await edit(p,N4);await submit(p,N4);await checkpoint(p,'saved',[op,N4],[]);await snap(p,'result');await undo(p);await undo(p);await checkpoint(p,'restored',[],[])
await launch(p,S1);await edit(p,S1);await leave(p,S1,'Escape');await inspect(p,S1,'discard');await leave(p,S1,'Discard');await checkpoint(p,'discard-shift',[],[])
}

const xN=n('s4','HOLD / 保留在便箋編輯器'),xS=s('s4',{start:'12:38'})
async function collision(mode){
let c=await browser.newContext(config()),A=await page(c),B=await page(c)
await launch(A,xS);await launch(B,xN);await edit(A,xS);await edit(B,xN);await leave(A,xS,'x');await leave(B,xN,'Escape')
let R=await page(c)
await checkpoint(R,'initial',[],[xS,xN])
if(mode==='notesFirst'){await inspect(R,xN,'note');await snap(R,'note');await leave(R,xN,'Discard');await checkpoint(R,'pruned',[],[xS]);await inspect(R,xS,'saved');await submit(R,xS);await checkpoint(R,'posted',[xS],[]);return}
await inspect(R,xS,'session')
if(mode==='shiftFirst'){await snap(R,'shift');await leave(R,xS,'Discard');await checkpoint(R,'after-discard',[],[xN]);await inspect(R,xN,'retained');await snap(R,'retained-note');return}
if(mode==='saveShift'){await snap(R,'shift');await submit(R,xS);await checkpoint(R,'after-save',[xS],[xN]);await inspect(R,xN,'retained');await snap(R,'retained-note');return}
if(mode==='expand'){await details(R);await snap(R,'expanded')}
await leave(R,xS,mode==='cross'?'x':'Escape')
await checkpoint(R,'after-close',[],[xS,xN]);await inspect(R,xN,'note after shift dismissed');await snap(R,'after-close-then-open-note')
await leave(R,xN,'Discard');await checkpoint(R,'after-note-discard',[],[xS])
await inspect(R,xS,'check shift');await snap(R,'unchecked-notes');await submit(R,xS)
await checkpoint(R,'after-shift-save',[xS],[]);await snap(R,'final')
}
async function separate(){
let ctx=await browser.newContext(config()),A=await page(ctx),B=await page(ctx)
await launch(A,xS);await launch(B,xN);await edit(A,xS);await edit(B,xN);await leave(B,xN,'Escape');await submit(A,xS)
let R=await page(ctx);await checkpoint(R,'after',[xS],[xN]);await inspect(R,xN,'surviving note');await snap(R,'remaining');await leave(R,xN,'Discard');await checkpoint(R,'final',[xS],[])
}

async function labels(w,h){
let context=await browser.newContext(config(w,h)),p=await page(context)
await launch(p,S4);await edit(p,S4);await snap(p,'move')
const rects=await p.getByRole('dialog').evaluate(root=>{
let walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),node,out={}
while(node=walker.nextNode()){
let str=node.textContent.trim();if(!str||!(/^(Starts|Ends|Move.*|12:20 PM)$/.test(str)))continue
let range=document.createRange();range.selectNodeContents(node);let rect=range.getBoundingClientRect()
if(rect.width)out[str]={x:rect.x,y:rect.y,right:rect.right,bottom:rect.bottom}
}
return out})
const move=await btn(p,/^Move session/).boundingBox()
json(trial+'-metrics',{rects,move})
const exact=rects['Move 12:20 PM']||rects['12:20 PM']
const label=rects.Ends
if(exact&&label)verify('Move text and Ends separate',exact.bottom<=label.y||label.bottom<=exact.y||label.x>=exact.right,true)
else throw Error('missing visible text metrics')
await press(p,/^Move session/);verify('tap proposed move',await box(p,'Starts').inputValue(),'12:20')
await leave(p,S4,'Discard')
}
async function independentRestart(){
const userDataDir=fs.mkdtempSync(path.resolve(folder,'temporary-profile-'))
const restart=()=>chromium.launchPersistentContext(userDataDir,{...config(),headless:true})
let c
try {
c=await restart()
let A=await page(c),B=await page(c)
await draft(A,shift1,'Escape');await draft(B,notes5,'x');await launch(A,notes4);await launch(B,shift3);await edit(A,notes4);await edit(B,shift3)
let pending=[shift1,notes5,notes4,shift3];let C=await page(c);await checkpoint(C,'pending',[],pending)
await c.close();events('closed whole browser with two open dialogs',true)
c=await restart();let R=await page(c);await checkpoint(R,'restored',[],pending);await snap(R,'reopened')
for(let op of pending){await inspect(R,op,'retained');await leave(R,op,'Discard');await checkpoint(R,'removed-'+op.id,[],pending.slice(pending.indexOf(op)+1))}
} finally {await c?.close().catch(()=>{});fs.rmSync(userDataDir,{recursive:true,force:true})}
}
async function singlePage(){
let p=await page(await browser.newContext(config()))
await draft(p,xS,'x');await draft(p,xN,'Escape');await checkpoint(p,'both',[],[xS,xN]);await snap(p,'both')
await inspect(p,xS,'session');await snap(p,'just-resumed');await leave(p,xS,'Discard');await checkpoint(p,'discarded',[],[xN]);await inspect(p,xN,'note');await snap(p,'note')
}
async function singleTabUpgrade(){
let host=await browser.newContext(config()),a=await page(host),b=await page(host),aux=await page(host)
await draft(aux,shift4,'Escape');await draft(aux,notes5,'x');const original=await memory(aux)
json('legacy-live-input',original)
await draft(a,shift1,'x');await draft(b,notes2,'Escape')
await checkpoint(a,'final',[],[shift1,shift4,notes2,notes5])
let fresh=await page(host);await checkpoint(fresh,'reopened',[],[shift1,shift4,notes2,notes5])
}
async function more(){
for(let [name,fn] of [['restart',restart],['legacy',legacy],['legacy-live',singleTabUpgrade],['distinct',independentRestart],['transfer',transfer],['phone-390',()=>mobile(390,844)],['phone-320',()=>mobile(320,680)],['phone-short',()=>mobile(320,480)],['move-320',()=>labels(320,680)],['move-short',()=>labels(320,480)],['move-390',()=>labels(390,844)],['single-tab',singlePage],['separate',separate],...['shiftFirst','notesFirst','saveShift','escape','cross','expand'].map(m=>[m,()=>collision(m)])])if(!process.argv[4]||process.argv[4]===name)await go(name,fn)
}
;(async()=>{try{url=await start();browser=await chromium.launch();json('runtime',{version:browser.version(),node:process.version,url});await go('base',initial);if(!gold)throw Error('base missing');if(!process.argv[3]||process.argv[3]==='matrix')await matrix();if(typeof more==='function'&&process.argv[3]!=='matrix')await more();console.log('Checks '+checks.length+' Failed '+errors.length);if(errors.length)process.exitCode=1}finally{await browser?.close();server.close()}})()
