const fs=require('node:fs'),assert=require('node:assert/strict')
require('./host.cjs')(async(browser,url)=>{
const baseline=JSON.parse(fs.readFileSync('downloads/baseline.json'))
const s4=data=>data.find(x=>x.id==='s4')
const HOLD='HOLD\n繁中便箋，保留兩把夾具\n13:15 取件  ', FINAL='FINAL\n椅子已交付\n記得通知志工', SPACE='  取件說明\n請保留\n',LATEST='最新取件說明'
const orig=s4(baseline.sessions)
const ctxs=[], scope=process.argv[2]||'test', out=scope+'.jsonl'
let label, failures=[], total=0
if(fs.existsSync(out))throw Error('Use a new run name')
const log=(what,data={})=>fs.appendFileSync(out,JSON.stringify({case:label,what,...data})+'\n')
const check=(what,actual,expected)=>{total++;try{assert.deepStrictEqual(actual,expected);log(what,{ok:true})}catch(e){let problem={case:label,what,actual,expected};failures.push(problem);log(what,{ok:false,actual,expected});console.log('FAIL',label,what,e.message.slice(0,400))}}
const test=async(name,fn)=>{label=name;let n=failures.length;try{await fn()}catch(e){let problem={case:label,exception:e.stack};log('exception',problem);console.error(name,e.stack.slice(0,650));failures.push(problem);for(let ctx of ctxs)for(let p of ctx.pages())await screen(p,'stopped').catch(()=>{})}finally{for(let ctx of ctxs.splice(0))await ctx.close();console.log(label,n===failures.length?'PASS':'FAILED',total)}}
const context=async(width=1440,height=900,mobile=false)=>{let c=await browser.newContext({viewport:{width,height},locale:'en-US',hasTouch:mobile,isMobile:mobile,acceptDownloads:true,deviceScaleFactor:1});ctxs.push(c);log('new context',{width,height,mobile});return c}
const page=async(c,key='A')=>{let p=await c.newPage();p.setDefaultTimeout(2500);p.k=key;p.on('pageerror',e=>check('page exception',e.message,null));await p.goto(url);log('open page',{key});return p}
const reopen=async p=>{let c=p.context(),k=p.k;await p.close();return page(c,k+'R')}
const btn=(p,name)=>p.getByRole('button',{name}),dlg=p=>p.getByRole('dialog')
const edit=p=>btn(p,/^(Edit Chairs|Resume draft for Chairs)/),note=p=>btn(p,/^Edit notes for Chairs/),start=p=>p.getByLabel('Starts',{exact:true}),end=p=>p.getByLabel('Ends',{exact:true}),memo=p=>p.getByRole('textbox',{name:'Handover notes'}),resume=p=>btn(p,/^Resume [0-9]+ draft/)
const screen=async(p,name)=>{let file='shots/'+[scope,label,p.k,name].join('-')+'.png';await p.waitForTimeout(80);await p.screenshot({path:file});log('screen',{file})}
const action=async(p,b,kind='click')=>{log(kind,{key:p.k,button:String(b)});if(kind==='key') {await b.focus();await p.keyboard.press('Enter')} else await b[kind]()}
const set=async(p,field,value)=>{log('fill',{key:p.k,field:String(field),value});await field.fill(value);check('field after fill',await field.inputValue(),value)}
const close=async(p,how='esc')=>{if(how==='esc'){log('Escape',{key:p.k});await p.keyboard.press('Escape')}else await action(p,btn(p,/^Close editor|^Close notes/));await dlg(p).waitFor({state:'hidden'})}
const save=async(p,n=false,kind='click')=>{await action(p,btn(p,n?/^Save note$/:/^Save$/),kind);await dlg(p).waitFor({state:'hidden'})}
const discard=async p=>{await action(p,btn(p,/^Discard$/));await dlg(p).waitFor({state:'hidden'})}
const undo=async p=>action(p,btn(p,/Undo last change/))
const count=async(p,n,stage)=>{let b=p.getByRole('banner');let txt=await b.ariaSnapshot();log('status '+stage,{key:p.k,txt});check('status '+p.k+' '+stage,Number(txt.match(/Resume (\d+) draft/)?.[1]||0),n)}
const download=async(p,tag)=>{let file='downloads/'+[scope,label,p.k,tag].join('-')+'.json';await p.getByText('Files',{exact:true}).click();let pending=p.waitForEvent('download');await btn(p,/Save workspace/).click();let d=await pending;await d.saveAs(file);log('download',{file,offered:d.suggestedFilename()});return file}
const upload=async(p,file,n=2)=>{await p.getByText('Files',{exact:true}).click();let pending=p.waitForEvent('filechooser');await btn(p,/Open workspace/).click();await(await pending).setFiles(file);let q=dlg(p);await q.waitFor();let preview=await q.ariaSnapshot();log('preview',{file,preview});if(n)check('import preview',preview.includes(n+' draft'),true);await screen(p,'import');await action(p,q.getByRole('button',{name:'Open workspace'}));await q.waitFor({state:'hidden'});await count(p,n,'import')}
const expected=(mods=[],sd,nd)=>{let seq=[{},...mods].map(m=>{let a=structuredClone(baseline.sessions);Object.assign(s4(a),m);return a});return {...baseline,sessions:seq.at(-1),history:[...baseline.history,...seq.slice(0,-1)],sessionDrafts:sd?[['s4',typeof sd==='string'?{start:sd}:sd]]:[],noteDrafts:nd!==undefined?[['s4',nd]]:[]}}
const verify=async(p,tag,mods=[],sd,nd,counts=true)=>{let file=await download(p,tag), got=JSON.parse(fs.readFileSync(file)),want=expected(mods,sd,nd);for(let k of ['sessions','history','sessionDrafts','noteDrafts','format','version','view'])check(p.k+' '+tag+' '+k,got[k],want[k]);if(counts)await count(p,want.sessionDrafts.length+want.noteDrafts.length,tag);return file}
const resumeTime=async(p,t='12:38',header=false)=>{await action(p,header?resume(p):edit(p));check('resumed time',await start(p).inputValue(),t)}
const resumeNote=async(p,h=HOLD,header=false)=>{await action(p,header?resume(p):note(p));check('resumed note',await memo(p).inputValue(),h)}
const dual=async(p)=>{await action(p,edit(p));await set(p,start(p),'12:38');await close(p,'x');await count(p,1,'time');await action(p,note(p));check('original note',await memo(p).inputValue(),orig.notes);await set(p,memo(p),HOLD);await close(p);await count(p,2,'dual');await screen(p,'dual');return verify(p,'dual',[],'12:38',HOLD)}
const done=()=>{let report={total,failures,chrome:browser.version()};fs.writeFileSync(scope+'-results.json',JSON.stringify(report,null,2));console.log('CHECKS',total,'FAILURES',failures.length);if(failures.length)process.exitCode=1}
await test('crossBothOpen',async()=>{
let c=await context(),a=await page(c),b=await page(c,'B');await action(b,edit(b));await set(b,start(b),'12:38');await close(b,'x')
await action(a,note(a));await set(a,memo(a),HOLD);await screen(a,'hold');await resumeTime(b);await screen(b,'resumed')
await set(a,memo(a),FINAL);await screen(a,'final');await save(a,true);await verify(a,'note',[{notes:FINAL}],'12:38')
await set(b,start(b),'12:41');await screen(b,'time');await save(b)
let changes=[{notes:FINAL},{start:'12:41',notes:FINAL}];let d=await page(c,'C')
for(let p of [a,b,d]){await verify(p,'saved',changes);await screen(p,'saved')}
await undo(a);for(let p of [b,d,a])await verify(p,'undo1',changes.slice(0,1));await undo(b);for(let p of [a,b,d])await verify(p,'undo2')
})
await test('short-scroll',async()=>{
let p=await page(await context(320,480,true));await action(p,edit(p),'tap');await set(p,start(p),'12:35');await btn(p,/Move session to 12:20 PM/).tap()
await p.getByText('Session details & notes',{exact:true}).tap();await screen(p,'details');log('expanded',{dialog:await dlg(p).ariaSnapshot()})
let q=dlg(p).locator('textarea:visible');await q.scrollIntoViewIfNeeded();await q.tap();await screen(p,'scrolled')
let bb=await btn(p,/^Save$/).boundingBox();log('save position',{bb});check('save accessible after scroll',bb.y+bb.height<=480&&bb.y>=0,true)
await save(p,false,'tap');await verify(p,'saved',[{start:'12:20',end:'13:30'}]);await undo(p);await verify(p,'undo')
})
done()
})
