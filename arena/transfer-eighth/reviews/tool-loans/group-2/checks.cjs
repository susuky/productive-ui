const {runner,save,here,root,sample,all,sizes,wait,path,fs,sa}=require('./runtime.cjs');
const {S,expected,date,newLoan,originalNote,pair,parse,csvCheck,newRecord,dueOn}=require('./compare.cjs');
const adapters=require('./controls.cjs'),alias=process.argv[2],A=adapters[alias],attempt=process.env.ATTEMPT||'original';
const prefix=path.join(here,'core',alias,attempt);
const name=n=>'TL'+('0'+n).slice(-2);
runner(async({open,change,origin,browser})=>{
const active=new Set();
let z,rec,folder,size,log,actions=[],files,problems,seq;
async function start(which=alias,reuse=null){z=await open(which,size,actions,reuse);active.add(z.ctx);return z}
async function load(which=alias,file=sample){await start(which);await A.load(z,file);await wait(150);return z}
async function reopen(target=alias){const old=z,ctx=z.ctx;await old.p.close();log('closed tab',old.p.url());change(target);await start(target,ctx);log('same browser context and URL',z.ctx===ctx,z.p.url()===old.p.url(),target);return z}
async function run(n,fn){
size=sizes[Math.max(0,n-10)];seq=name(n);folder=path.join(prefix,seq);fs.mkdirSync(folder,{recursive:true});actions.splice(0);files=[];problems=[];log=(...arr)=>actions.push(arr);rec={id:seq,alias,attempt,configuredViewport:size,viewport:size,size:size.join('x'),actions,files,problems,started:new Date().toISOString(),steps:[]};
try{await fn();rec.completed=true}catch(e){rec.completed=false;rec.error=e.message.slice(0,1400);console.error('INTERRUPTED',seq,rec.error);if(z&&!z.p.isClosed()){await shot('interruption');await z.dump(23,220);console.log((await z.loc('body').innerText()).slice(-350))}}
finally{if(z&&!z.p.isClosed())Object.assign(rec,await z.view());else Object.assign(rec,rec.steps.length?((({actualViewport,visualViewportScale,width,scroll})=>({actualViewport,visualViewportScale,width,scroll}))(rec.steps.at(-1))):actions.find(a=>a[0]==='open')?.[3]);if(problems.length&&z&&!z.p.isClosed())await shot('discrepancy');rec.ended=new Date().toISOString();let count={};for(let [action] of actions)count[action]=(count[action]||0)+1;rec.actionCounts=count;save(path.join(folder,'journey.json'),rec);console.log(seq,rec.completed?'observed':'interrupted',rec.actualViewport,rec.visualViewportScale,problems.map(x=>x[0]),count);if(!rec.completed)process.exitCode=1}
}
async function shot(stem){let nm=stem+'.png';await z.shot(path.join(folder,nm));files.push(nm);log('screenshot',nm)}
async function state(what,retain=false){await wait(90);let body=await z.loc('body').innerText(),info={what,...await z.view(),content:body,controls:await visible()};rec.steps.push(info);log('observe',what);if(retain)await shot(what);return info}
async function visible(){return z.loc('input:visible,textarea:visible,button:visible,select:visible').evaluateAll(v=>v.map(e=>[e.id||e.localName,e.getAttribute('aria-label'),e.title,e.innerText?.replace(/\s+/g,' ').trim(),e.value,e.disabled?'DISABLED':null,e.ariaPressed,e.getAttribute('aria-selected')].filter(Boolean).join(' ')))}
function test(label,b,evidence=''){if(!b)problems.push([label,evidence]);log('check',label,!!b)}
async function exportFile(label,extra=[],q=z){const nm=label+'.json',f=path.join(folder,nm);await A.out(q,f);files.push(nm);const {doc,summary}=parse(f,extra);rec[ label ]=summary;console.log(label,summary.loans+'/'+summary.totalItems,summary.outstanding+'/'+summary.availableCount,'history',summary.historyCount,'diff',summary.diff.map(x=>x.label));test(label+' exact source, items and changed fields',summary.diff.length===0,summary.diff);if(await q.btn(/Close/i).count()&&await q.loc('#exportWork:visible').count())await q.tap(q.btn(/^Close/i).first());return f}
async function inspectSaved(label,extra=[]){const other=await open(alias,size,actions,z.ctx);try{await exportFile(label,extra,other)}finally{await other.p.close();await z.p.bringToFront()}}
async function basket(m='M-001',ids=['T-002','T-003'],note=newLoan.note){await z.tap('#newLoan');await z.tap(z.btn(new RegExp(m)));for(let t of ids)await z.tap(z.btn(new RegExp('^(?!Undo|Return).*'+t)));if(await z.loc('button#review:visible, #reviewButton:visible').count())await z.tap('button#review:visible, #reviewButton:visible');await z.fill('#due',dueOn);if(note)await z.fill('#note',note)}
async function commit(){await z.tap('#submitLoan');await wait(110)}
async function ret(t){await A.ret(z,t);await wait(80)}
async function undo(){await z.tap('#undo');await wait(100)}
async function check1(){
await load();await exportFile('initial');
for(const [tag,regex,ids] of [['overdue',/^Overdue/,['L-003','L-005']],['partial',/^Partial/,['L-006']],['completed',/^(Completed|Returned)/,['L-001','L-002']],['all',/^All/,S.loans.map(l=>l.id)]]){
await z.tap(z.btn(regex));let v=await state(tag,tag==='partial');const loans=[...new Set(v.content.match(/L-\d{3}/g))].sort();test(tag+' IDs',JSON.stringify(loans)===JSON.stringify([...ids].sort()),loans);if(tag==='partial')test('due today',/today|Dec 14|2026-12-14/i.test(v.content),v.content)}
await z.tap('#newLoan');await z.fill('#find','Jamie Park');let m=await state('Jamie');test('two IDs for Jamie',m.content.includes('M-001')&&m.content.includes('M-007')&&m.controls.filter(x=>/Jamie Park/.test(x)&&/M-00[17]/.test(x)).length===2,m.controls.slice(-3));
await z.fill('#find','M-007');await state('member-id');await z.tap(z.btn(/M-007/));await z.fill('#find','Cordless drill');let tools=await state('copies',true);
for(let t of ['T-001','T-002','T-003']){let b=z.btn(new RegExp(t)).last();test(t+' state',(await b.isDisabled())===(t==='T-001'),tools.controls.slice(-5))}
await z.fill('#find','T-003');await state('asset-id');await z.close()
}
async function check2(){
await load('original/product');await z.tap('#newLoan');await z.tap('#member');await z.tap(z.btn(/M-003/));await z.tap('#asset');await z.tap(z.btn(/T-004/));await z.fill('#due',dueOn);await z.fill('#note',originalNote);await commit();const loan=newRecord('M-003',['T-004'],originalNote);await state('original-saved',true);await exportFile('original-saved',[loan]);await reopen();await state('upgraded',true);await exportFile('migrated',[loan]);await ret('T-004');let returned=structuredClone(loan);returned.items[0].returnedOn=date;await exportFile('returned',[returned]);await undo();await exportFile('undone',[loan]);await z.close()
}
async function check3(){await load();await basket();await state('review',true);await commit();await state('checkout');await exportFile('S3',[pair()])}
async function check4(){
await load();
const focus=async()=>z.p.evaluate(()=>{let el=document.activeElement,r=el.getBoundingClientRect(),s=getComputedStyle(el);return {id:el.id||'',text:[el.ariaLabel,el.title,el?.innerText?.slice(0,60)].filter(Boolean).join(' ').replace(/\s+/g,' '),tag:el.localName,aria:el.getAttribute('aria-activedescendant'),rect:[r.left,r.top,r.width,r.height].map(Math.round),ring:[s.outline,s.boxShadow],onScreen:r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight}});
async function seek(test,description,back=false){
let start,seen=0;for(let i=0;i<44;i++){
let f=await focus();log('focus',f);if(test(f)){if(!f.onScreen)log('focus offscreen',f);return true}const key=JSON.stringify([f.id,f.text,f.tag]);if(i===1)start=key;
await z.key(back?'Shift+Tab':'Tab')
}
throw new Error('Keyboard focus not reached: '+description)
}
const go=(id,back)=>seek(x=>x.id===id,id,back);
async function press(){await z.key('Enter');await wait(120)}
async function pick(id){
await go('find');if(await z.loc('#find').inputValue())await z.key('Control+a');log('type',id);await z.p.keyboard.type(id,{delay:32});await wait(135);
const options=(await visible()).filter(a=>a.startsWith('button ')&&a.includes(id));log('matches',id,options);let f=await focus();
if(f.aria||await z.loc('[role=option][aria-selected=true]:visible').count()){await press();return}
try{await seek(x=>x.tag==='button'&&x.text.includes(id)&&!/^Remove /.test(x.text),id);await press()}catch(e){log('native navigation',e.message,'use Enter over filtered search');await go('find');await press()}
}
const review=async()=>{if(await z.loc('button#review:visible').count()){await go('review');await press()}};
await go('newLoan');await press();await pick('M-001');await pick('T-002');await pick('T-003');await review();await state('initial-draft');
await seek(x=>x.tag==='button'&&/Remove .*T-003/.test(x.text),'remove T-003',alias==='Y23');await press();await state('removed');
await seek(x=>x.tag==='button'&&(x.id==='member'||x.id==='changeMember'||/Change member/i.test(x.text)||/Jamie Park.*Change/i.test(x.text)),'change member',alias!=='Y23');await press();await pick('M-007');
if(!await z.loc('#find:visible').count()){await seek(x=>x.id==='asset'||/Add tools/.test(x.text),'add tools');await press()}
await pick('T-009');await review();
let due=await z.loc('#due').inputValue();log('visible due',due);
if(due!==dueOn){await go('due');for(let k of '12212026')await z.key(k)}
await go('submitLoan');await state('before-keyboard-submit',true);log('keyboard-only before submit');await press();await state('keyboard-submitted');log('end keyboard-only');await exportFile('revised',[newRecord('M-007',['T-002','T-009'])]);await z.close()
}
async function check5(){
await load();await z.tap('#newLoan');await z.tap(z.btn(/M-001/));
async function attemptButton(b,desc){await b.scrollIntoViewIfNeeded();let r=await b.boundingBox();let disabled=await b.isDisabled();log('attempt',desc,{disabled,rect:r});if(disabled){let x=r.x+r.width/2,y=r.y+r.height/2;let hit=await b.evaluate((e,[x,y])=>e.contains(document.elementFromPoint(x,y)),[x,y]);if(hit){await z.p.mouse.click(x,y);log('native click disabled',desc)}else log('occluded',desc)}else await z.tap(b);await wait(100)}
await attemptButton(z.btn(/T-001/).last(),'T-001');await state('unavailable',true);await inspectSaved('after-unavailable');
let submit=z.loc('#submitLoan:visible,button#review:visible,#reviewButton:visible').first();if(await submit.count()){await attemptButton(submit,'empty');if(await z.loc('#submitLoan:visible').count()&&await z.loc('#submitLoan').isDisabled())log('empty checkout disabled')}else log('no checkout action offered');await state('empty');await inspectSaved('after-empty');
let copy=z.btn(/T-002/).first();await z.tap(copy);await state('added-once');if(await copy.count())await attemptButton(copy,'same T-002');else log('T-002 not offered again');await state('added-twice',true);await inspectSaved('after-duplicate');
if(await z.loc('button#review:visible').count()&&await z.loc('#review').isEnabled()){await z.tap('button#review');await state('deduplicated-review')}
if(await z.loc('#submitLoan:visible').count()&&await z.loc('#submitLoan').isEnabled()){await commit();await exportFile('single-after-dedup',[newRecord('M-001',['T-002'])])}
await z.close()
}
async function check6(){await ret('T-002');await state('partial',true);await exportFile('returned-2',[pair(['T-002'])]);await undo();await exportFile('undo',[pair()]);await ret('T-002');await exportFile('partial',[pair(['T-002'])])}
async function check7(){await reopen();await state('reopened');await exportFile('reopened',[pair(['T-002'])]);await undo();await exportFile('undo',[pair()]);await ret('T-003');await state('corrected',true);await exportFile('corrected',[pair(['T-003'])])}
let transfer;
async function check8(){await A.search(z,'M-001');await wait(150);let d=await state('filtered',true);test('filtered list excludes unrelated loans',d.content.includes('M-001')&&!d.content.includes('M-008'));transfer=await exportFile('H',[pair(['T-003'])])}
async function check9(){await state('still-filtered');let q=await z.loc('#search').inputValue();log('current filter',q);const f=path.join(folder,'H.csv');await A.out(z,f,true);files.push('H.csv');rec.csv=csvCheck(f,transfer);test('13 exact rows including punctuation',rec.csv.ok,rec.csv.header);console.log('CSV',rec.csv.header,rec.csv.rowCount,rec.csv.diff.length);await z.close()}
async function check10(){
await load(alias,transfer);await state('receiver');await exportFile('received',[pair(['T-003'])]);await undo();await exportFile('undo',[pair()]);await ret('T-002');await exportFile('first-return',[pair(['T-002'])]);await ret('T-003');const done=pair(['T-002','T-003']);await exportFile('both-returned',[done]);await basket('M-008',['T-003'],'');await commit();await state('next-member',true);const next=[done,newRecord('M-008',['T-003'])];await exportFile('next',[...next]);await reopen();await state('reopened');await exportFile('reopened',next);await z.close()
}
async function phone(i){
await load();log('begin touch visit');await z.tap('#newLoan');await z.tap(z.btn(/M-001/));await z.tap(z.btn(/T-002/));await z.tap(z.btn(/T-003/));await z.tap('button#review:visible, #reviewButton:visible');log('default due',await z.loc('#due').inputValue());await state('mobile-review',true);await commit();await state('committed');await ret('T-002');await state('partial',true);await undo();await state('undone');let file=await exportFile('transfer',[pair([],'')]);await z.close();log('clean receiving context');await load(alias,file);let before=await state('before-remaining-return');for(let t of ['T-002','T-003'])test(t+' still on loan',before.controls.some(a=>a.includes(t)&&a.includes('Return')));await ret('T-003');await state('final',true);log('end touch visit');await exportFile('final',[pair(['T-003'],'')]);await z.close()
}
try{
for(const n of process.argv.slice(3).map(Number)){let prev=z;await run(n,[null,check1,check2,check3,check4,check5,check6,check7,check8,check9,check10,()=>phone(1),()=>phone(2)][n]);if(n===4||n===5)z=prev;}
}finally{for(let c of active)await c.close()}
})
