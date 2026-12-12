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
for(const [width,height] of [[1440,900],[390,844],[320,680],[320,480]])await test('v'+width+'x'+height,async()=>{
let mobile=width<500,c=await context(width,height,mobile),p=await page(c),kind=mobile?'tap':'key'
await edit(p).scrollIntoViewIfNeeded();await screen(p,'row');await action(p,edit(p),kind)
if(mobile){await end(p).tap();await p.keyboard.press('Escape').catch(()=>{}) ;if(!(await start(p).isVisible()))await action(p,edit(p),'tap');await start(p).tap();await set(p,start(p),'12:35')}
else{await start(p).focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('3');await p.keyboard.press('5');let typed=await start(p).inputValue();log('keyboard input',{typed});if(typed!=='12:35')await set(p,start(p),'12:35')}
const move=btn(p,/Move session to 12:20 PM/)
await move.waitFor();await screen(p,'suggest')
let values=[await start(p).inputValue(),await end(p).inputValue()]
check('times before',values,['12:35','13:45'])
const geo=async l=>l.evaluate(el=>{let b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;return {text:el.innerText||el.value,rect:b.toJSON(),hit:el.contains(document.elementFromPoint(x,y)),visible:b.x>=0&&b.y>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,overflow:[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]}})
const geometry=async stage=>{let rec={};for(let [key,loc] of [['starts',start(p)],['ends',end(p)],['save',btn(p,/^Save$/)],['discard',btn(p,/^Discard$/)],['startsLabel',dlg(p).getByText('Starts',{exact:true})],['endsLabel',dlg(p).getByText('Ends',{exact:true})],...(stage==='suggest'?[['move',move]]:[])]){let r=rec[key]=await geo(loc);check(stage+' '+key+' fully visible',r.visible,true);check(stage+' '+key+' hit test',r.hit,true);if(key==='move')check('move text',r.text.replace(/\s+/g,' '),'Move 12:20 PM')}
log('geometry',{stage,rec});check('input y align',rec.starts.rect.y,rec.ends.rect.y);check('input height',rec.starts.rect.height,rec.ends.rect.height);check('label separation',rec.startsLabel.rect.right<=rec.endsLabel.rect.left,true)
}
await geometry('suggest')
if(mobile)await move.tap();else{await start(p).focus();for(let i=0;i<6;i++){await p.keyboard.press('Shift+Tab');if(await move.evaluate(el=>document.activeElement===el))break}check('Shift-Tab to move',await move.evaluate(el=>document.activeElement===el),true);await p.keyboard.press('Enter')}
await screen(p,'moved');check('moved times',[await start(p).inputValue(),await end(p).inputValue()],['12:20','13:30']);await geometry('moved')
await save(p,false,kind);await screen(p,'saved');await verify(p,'saved',[{start:'12:20',end:'13:30'}]);await action(p,btn(p,/Undo last change/),kind);await verify(p,'undone')
})
done()
})
