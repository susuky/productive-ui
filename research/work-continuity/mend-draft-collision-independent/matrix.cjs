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
await p.goto(url);await p.getByRole('heading',{name:'Volunteer schedule',exact:true}).waitFor()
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
;(async()=>{try{url=await start();browser=await chromium.launch();json('runtime',{version:browser.version(),node:process.version,url});await go('base',initial);if(!gold)throw Error('base missing');if(!process.argv[3]||process.argv[3]==='matrix')await matrix();if(typeof more==='function'&&process.argv[3]!=='matrix')await more();console.log('Checks '+checks.length+' Failed '+errors.length);if(errors.length)process.exitCode=1}finally{await browser?.close();server.close()}})()
