'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{isDeepStrictEqual:eq}=require('node:util');
const cwd=__dirname;
const site=path.resolve(process.env.SITE||path.join(cwd,'site'));
const out=path.resolve(process.env.OUT||path.join(cwd,'runs',new Date().toISOString().replace(/[:.]/g,'-')));
fs.mkdirSync(out,{recursive:true});
function record(name,data){fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,2)+'\n')}
const sample=JSON.parse(fs.readFileSync(path.join(site,'sample.json')));
let browser, url;
const labels={desktop:[1376,856],phone:[390,844],compact:[320,568],short:[360,420]};
async function serverRun(body){
 const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const f=path.join(site,pathname==='/'?'index.html':pathname);
  if(!f.startsWith(site+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':({'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png'})[path.extname(f)]||'application/octet-stream'});
  fs.createReadStream(f).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));url='http://127.0.0.1:'+server.address().port+'/';
 try{browser=await chromium.launch({headless:true,args:['--disable-gpu']});console.log(browser.version(),out);await body()}
 finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r))}
}
async function context(size){
 const [width,height]=labels[size];
 const c=await browser.newContext({viewport:{width,height},isMobile:size!=='desktop',hasTouch:size!=='desktop',acceptDownloads:true});
 c.setDefaultTimeout(4000);
 c.on('page',p=>p.on('pageerror',e=>console.error('PAGE ERROR',e.stack)));
 return c;
}
async function openPage(c){
 const p=await c.newPage();await p.goto(url);await p.locator('#sessions button:visible').first().waitFor();return p;
}
const click=(p,selector)=>p.locator(selector).click();
const files=async p=>{if(!(await p.locator('#export-workspace').isVisible()))await click(p,'#files summary')};
async function download(p,label,format='json'){
 await files(p);
 const awaited=p.waitForEvent('download');
 await click(p,format==='json'?'#export-workspace':'#export-csv');
 const d=await awaited,f=path.join(out,label+'.'+format);
 await d.saveAs(f);return format==='json'?JSON.parse(fs.readFileSync(f,'utf8')):fs.readFileSync(f,'utf8');
}
const edit=async(p,id='s1')=>{await click(p,'[data-edit="'+id+'"]');await p.locator('#editor').waitFor()};
const expand=async p=>{if(!await p.locator('#station').isVisible())await click(p,'#session-details summary')};
const note=async (p,id='s1')=>{const n='[data-note-edit="'+id+'"]';if(!await p.locator(n).isVisible())await click(p,'[data-notes="'+id+'"]');await click(p,n);await p.locator('#note-editor').waitFor()};
const fill=async(p,id,v)=>{if(['station','notes','title'].includes(id))await expand(p);await p.locator('#'+id).fill(v)};
const finish=async (p,which='save',isNote=false)=>{const target=which==='save'?(isNote?'#note-form button[type=submit]':'#session-form button[type=submit]'):which==='close'?(isNote?'#close-note':'#close-editor'):(isNote?'#cancel-note':'#cancel-edit');await click(p,target);await p.locator(isNote?'#note-editor':'#editor').waitFor({state:'hidden'})};
const readFields=async p=>p.locator('#editor input:not([type=checkbox]),#editor textarea,#note-text').evaluateAll(es=>Object.fromEntries(es.map(e=>[e.id,e.value])));
const openMany=async(c,n)=>Promise.all([...Array(n)].map(()=>openPage(c)));
const closeAll=async c=>Promise.all(c.pages().map(p=>p.close()));
const observer=async(p,label)=>{const d=await download(p,label);console.log(label,d.sessions[0],d.history.length,d.sessionDrafts,d.noteDrafts,d.view)};

const clone=structuredClone;
const seed=sample.sessions[0];
const T={start:'09:15'},W={station:'桌 7, Oak'},H='HOLD',F='FINAL\n收班前覆核',N='Last call, "blue"\n補充\n鉗子';
const data=d=>{const {view,...rest}=d;return rest};
function expected(changes=[],sd={},nd){
 const result=clone(data(sample));
 for(const patch of changes){
  result.history.push(clone(result.sessions));
  Object.assign(result.sessions[0],patch);
 }
 if(Object.keys(sd).length)result.sessionDrafts=[['s1',sd]];
 if(nd!==undefined)result.noteDrafts=[['s1',nd]];
 return result;
}
const batch=[],allCases=[];
let current;
function eqCheck(name,actual,ref,extra={}){
 const pass=eq(actual,ref);
 current.checks.push({name,pass,...extra,...(pass?{}:{expected:ref,actual})});
 if(!pass)console.error('DIFFERENCE',current.name,name);
}
async function check(p,name,changes=[],sd={},nd){
 const file=current.name+'-'+name, d=await download(p,file);
 eqCheck(name,data(d),expected(changes,sd,nd),{file:file+'.json',view:d.view});return d;
}
async function fields(p,name,patch={},isNote=false){
 const read=await readFields(p),s={...seed,...patch},keys=isNote?['note-text']:['start','end','title','station','notes'];
 const actual=keys.map(k=>read[k]),want=keys.map(k=>isNote?s.notes:s[k]);
 eqCheck(name,actual,want,{keys});
}
async function layout(p,name,shot=true){
 const metrics=await p.evaluate(()=>{
  const body=document.documentElement, modal=document.querySelector('dialog[open]'),rect=modal?.getBoundingClientRect();
  return {page:body.clientWidth,content:body.scrollWidth,height:body.clientHeight,dialog:rect?.toJSON(),overflow:modal?modal.scrollWidth-modal.clientWidth:0}
 });
 eqCheck(name+' page overflow',metrics.page>=metrics.content&&metrics.overflow<=1,true,{metrics});
 if(shot)await p.screenshot({path:path.join(out,current.name+'-'+name+'.png')});
}
async function importUI(p,file){
 await files(p);const event=p.waitForEvent('filechooser');await click(p,'#open-workspace');await (await event).setFiles(path.join(out,file+'.json'));
 await p.locator('#workspace-open:enabled').waitFor();
 current.preview=await p.locator('#workspace-message').innerText();
 await click(p,'#workspace-open');await p.locator('#workspace-dialog').waitFor({state:'hidden'});
}
function testcase(name,size,run){allCases.push({name,size,run})}
async function main(){
 const select=new RegExp(process.env.PICK||'.');
 for(const {name,size,run} of allCases){
  if(!select.test(name))continue;
  current={name,size,checks:[]};batch.push(current);
  const c=await context(size);
  try{await run(c)}
  catch(e){current.error=e.stack;console.error(name,e.stack);
   for(const [idx,p] of c.pages().entries())if(!p.isClosed()&&(await p.locator('dialog[open]').count()))await p.screenshot({path:path.join(out,name+'-entry-error-'+idx+'.png')}).catch(()=>{})}
  finally{await c.close()}
  current.pass=!current.error&&current.checks.every(q=>q.pass);
  console.log(current.pass?'PASS':'CHECK',name,current.checks.length);
  record('checks.json',batch);
 }
 if(!batch.length)throw Error('No matching scenario.');
 if(batch.some(x=>!x.pass))process.exitCode=1;
}
const undo=async(p)=>{await click(p,'#undo')};
const resume=async c=>{await closeAll(c);return openPage(c)};
async function two(c){
 const [a,b,w]=await openMany(c,3);
 await Promise.all([edit(a),edit(b)]);await expand(b);
 return [a,b,w]
}
const putT=a=>fill(a,'start',T.start), putW=b=>fill(b,'station',W.station);
const both=async (a,b)=>Promise.all([putT(a),putW(b)]);

testcase('close-reopen','desktop',async c=>{
 const [a,b,w]=await two(c);await putT(a);await putW(b);
 await check(w,'both',[],{...T,...W});await finish(a,'close');await check(a,'a-closed',[],{...T,...W});
 await finish(b,'close');await check(b,'b-closed',[],{...T,...W});
 const q=await resume(c);await check(q,'reopened',[],{...T,...W});
 await edit(q);await expand(q);await fields(q,'resumed',{...T,...W});await layout(q,'resumed');
 await finish(q);await check(q,'save',[{...T,...W}]);await undo(q);await check(q,'undo');
});
for(const [side,size] of [['a','phone'],['b','compact']]){
 const first=side==='a',patch=first?T:W,rest=first?W:T;
 for(const action of ['save','discard','revert','close-tab'])testcase(action+'-'+side,size,async c=>{
  const [a,b,w]=await two(c),p=first?a:b,r=first?b:a;
  await both(a,b);await check(w,'paired',[],{...T,...W});
  const changes=action==='save'?[patch]:[];
  if(action==='close-tab')await p.close();
  else if(action==='revert'){const field=Object.keys(patch)[0];await fill(p,field,seed[field]);await check(w,'reverted',[],rest);await finish(p,'save')}
  else await finish(p,action);
  const pending=action==='close-tab'?{...T,...W}:rest;
  await check(w,'one-finished',changes,pending);
  if(action==='save')await fields(r,'other-tab',{...T,...W});
  if(action==='save'&&first)await layout(r,'pending');
  if(action==='save'){
   await finish(r);await check(w,'second-finished',[patch,rest]);
   await undo(w);await check(w,'undo-newest',[patch]);await undo(w);await check(w,'undo-earliest');
  }else{
   await finish(r,'close');const q=await resume(c);await check(q,'reopened',[],pending);
   await edit(q);await fields(q,'resumed',pending);await finish(q);await check(q,'resaved',[pending]);await undo(q);await check(q,'undo');
  }
 });
}
testcase('overlap-typing','short',async c=>{
 const [a,b,w]=await two(c);
 await Promise.all([a.locator('#start').fill('09:10'),b.locator('#station').fill('')]);
 await check(w,'blank',[],{start:'09:10',station:''});
 await Promise.all([putT(a),b.locator('#station').pressSequentially('Bench 27',{delay:12})]);
 const w2={station:'Bench 27'};await check(w,'both',[],{...T,...w2});
 await layout(b,'short-form');await finish(a);await check(w,'save-time',[T],w2);
 await undo(w);await check(w,'undo-time',[],w2);await fields(b,'station-still-pending',w2);
 await finish(b);await check(w,'save-workbench',[w2]);await undo(w);await check(w,'undo');
});
testcase('transfer','desktop',async c=>{
 const [a,b,w]=await two(c),n=await openPage(c);await note(n);await both(a,b);await fill(n,'note-text',N);
 await check(w,'send',[],{...T,...W},N);await closeAll(c);
 const fresh=await context('compact');
 try{
  const p=await openPage(fresh);await importUI(p,'transfer-send');await check(p,'imported',[],{...T,...W},N);
  await edit(p);await expand(p);await fields(p,'resumed',{...T,...W});await layout(p,'compact');
  const next={...T,station:'新桌 08'};await fill(p,'station',next.station);await finish(p);await check(p,'continued',[next],{},N);
  const r=await resume(fresh);await check(r,'reopened',[next],{},N);
  await note(r);await fields(r,'note-restored',{notes:N},true);await finish(r,'save',true);await check(r,'saved-note',[next,{notes:N}]);
  await undo(r);await check(r,'undo-note',[next]);await undo(r);const q=await resume(fresh);await check(q,'undo-session');
 }finally{await fresh.close()}
});

for(const [action,size] of [['save-session','desktop'],['save-note','phone'],['discard-session','compact'],['discard-note','short']]){
 testcase('independent-'+action,size,async c=>{
  const [a,b,w]=await openMany(c,3);await Promise.all([edit(a),note(b)]);
  const S=action==='save-note'?'':'Session\n持續編輯',D=action==='save-session'?'':N;
  await Promise.all([fill(a,'notes',S),fill(b,'note-text',D)]);
  await check(w,'pending',[],{notes:S},D);
  const editNote=action.endsWith('-note'),save=action.startsWith('save');
  const first={notes:editNote?D:S},rest={notes:editNote?S:D},changes=save?[first]:[];
  if(action==='discard-note')await layout(b,'short-note');
  await finish(editNote?b:a,save?'save':'discard',editNote);
  await check(w,'first',changes,editNote?rest:{},editNote?undefined:D);
  await fields(editNote?a:b,'other-text',rest,!editNote);
  await finish(editNote?a:b,'close',!editNote);
  const p=await resume(c);await check(p,'reopen',changes,editNote?rest:{},editNote?undefined:D);
  if(editNote)await edit(p);else await note(p);
  await fields(p,'resumed-text',rest,!editNote);
  await finish(p,'save',!editNote);await check(p,'second',[...changes,rest]);await undo(p);await check(p,'undo2',changes);
  if(save){await undo(p);await check(p,'undo1')}
 });
}
for(const [fromNote,size] of [[true,'desktop'],[false,'phone']]){
 for(const matching of [false,true])testcase('hold-'+(fromNote?'note':'session')+(matching?'-matching':'-pristine'),size,async c=>{
  const [a,b,w]=await openMany(c,3),openB=fromNote?note:edit,openA=fromNote?edit:note;
  await Promise.all([openA(a),openB(b)]);
  if(matching)await fill(a,fromNote?'notes':'note-text',H);
  const edits=[];
  for(const value of [H,F]){
   if(edits.length)await openB(b);
   await fill(b,fromNote?'note-text':'notes',value);await finish(b,'save',fromNote);edits.push({notes:value});
   await check(w,value===H?'hold':'final',edits);
   await fields(a,'follow-'+edits.length,{notes:value},!fromNote);
  }
  await finish(a,'save',!fromNote);await check(w,'unchanged-save',edits);
  await undo(w);await check(w,'undo-final',[{notes:H}]);await undo(w);await check(w,'undo-hold');
 });
}
testcase('hold-station','compact',async c=>{
 const [a,b,w]=await two(c);const changes=[];
 for(const value of [H,'FINAL']){
  if(changes.length)await edit(b);
  await fill(b,'station',value);await finish(b);changes.push({station:value});
  await check(w,value,changes);await fields(a,'follow-'+value,{station:value});
 }
 await finish(a);await check(w,'pristine-save',changes);await undo(w);await check(w,'undo-final',changes.slice(0,1));await undo(w);await check(w,'undo-hold');
});

for(const act of ['discard','save-undo','save'])testcase('resume-shared-'+act,'desktop',async c=>{
 const [a,b,w]=await openMany(c,3);
 await edit(a);await putT(a);await finish(a,'close');
 await Promise.all([edit(a),edit(b)]);
 await fields(a,'initial-a',T);await fields(b,'initial-b',T);
 await putW(b);await check(w,'both',[],{...T,...W});
 await finish(a,act==='discard'?'discard':'save');
 const staged=act==='discard'?[]:[T];await check(w,'a',staged,W);
 if(act==='save-undo'){await undo(a);await check(w,'a-undo',[],W)}
 const saved=act==='save'?[T]:[];
 await fields(b,'pending-form',act==='save'?{...T,...W}:W);
 await finish(b,'close');const p=await resume(c);await check(p,'reopened',saved,W);
 await edit(p);await fields(p,'restored',act==='save'?{...T,...W}:W);await finish(p);await check(p,'saved',[...saved,W]);await undo(p);await check(p,'undo',saved);
});
for(const act of ['discard','save-undo'])testcase('resume-handover-'+act,'phone',async c=>{
 const [a,b,w]=await openMany(c,3);
 await note(a);await fill(a,'note-text',N);await finish(a,'close',true);
 await Promise.all([note(a),note(b)]);await fields(a,'restored-a',{notes:N},true);await fields(b,'restored-b',{notes:N},true);
 await finish(a,act==='discard'?'discard':'save',true);
 if(act==='save-undo'){await check(w,'saved',[{notes:N}]);await undo(a)}
 await check(w,'resolved');await fields(b,'untouched',{},true);await finish(b,'close',true);
 await check(w,'after-close');const q=await resume(c);await check(q,'reopen');
});


for(const change of ['save','edit-more','no-workbench'])testcase('discard-open-'+change,'phone',async c=>{
 const [a,b,w]=await openMany(c,3);await edit(a);await putT(a);await finish(a,'close');
 await Promise.all([edit(a),edit(b)]);await fields(b,'resumed',T);
 if(change!=='no-workbench')await putW(b);
 await finish(a,'discard');const before=change==='no-workbench'?{}:W;await check(w,'a-discard',[],before);
 const result=change==='edit-more'?{station:'Bench 82'}:before;
 if(change==='edit-more'){await fill(b,'station',result.station);await check(w,'edited-again',[],result)}
 await fields(b,'after-discard',result);
 if(change==='save')await layout(b,'before-save');
 await finish(b);const changes=Object.keys(result).length?[result]:[];
 await check(w,'b-save',changes);const q=await resume(c);await check(q,'reopened',changes);
 if(changes.length){await undo(q);await check(q,'undo')}
});
testcase('discard-open-note','desktop',async c=>{
 const [a,b,w]=await openMany(c,3);
 await note(a);await fill(a,'note-text',N);await finish(a,'close',true);
 await Promise.all([note(a),note(b)]);await fields(b,'resumed',{notes:N},true);
 await finish(a,'discard',true);await check(w,'a-discard');await fields(b,'still-visible',{},true);
 await finish(b,'save',true);await check(w,'b-save');const q=await resume(c);await check(q,'reopened');
});


function csvExpected(sessions){
 const names={p1:'Priya Shah',p2:'Tom Bennett',p3:'Marta Silva',p4:'Elliot Green'};
 const rows=[['Date','Start','End','Session','Workbench','Volunteers','Notes','Overlaps']];
 for(const s of sessions){
  const overlap=[];
  for(const t of sessions)if(t.id!==s.id&&t.start<s.end&&t.end>s.start)
   for(const id of s.volunteers)if(t.volunteers.includes(id))overlap.push(names[id]+' / '+t.title);
  rows.push(['2026-12-05',s.start,s.end,s.title,s.station,s.volunteers.map(id=>names[id]).join('; '),s.notes,overlap.join('; ')])
 }
 return '\uFEFF'+rows.map(row=>row.map(value=>'"'+value.replaceAll('"','""')+'"').join(',')).join('\r\n');
}
async function point(p,sel){
 const l=p.locator(sel);await l.waitFor();await l.scrollIntoViewIfNeeded();
 const b=await l.boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2)
}
async function armSave(p,isNote,method){
 const sel=(isNote?'#note-form':'#session-form')+' button[type=submit]';
 if(method==='enter'){
  for(let i=0;i<24&&!(await p.locator(sel+':focus').count());i++)await p.keyboard.press('Tab');
  assert.equal(await p.locator(sel+':focus').count(),1,'Save button requires keyboard focus');
  return ()=>p.keyboard.press('Enter');
 }
 await point(p,sel);await p.mouse.down();return ()=>p.mouse.up()
}
async function rapidUndo(a,b,format,label,changes){
 await files(b);const sel=format==='csv'?'#export-csv':'#export-workspace';
 await point(b,sel);await point(a,'#undo');await a.mouse.down();
 const ev=b.waitForEvent('download');
 const now=performance.now();
 await a.mouse.up();
 const exportIssued=performance.now();
 await b.mouse.down();await b.mouse.up();
 const d=await ev,file=current.name+'-'+label+'.'+format;
 await d.saveAs(path.join(out,file));
 const body=fs.readFileSync(path.join(out,file),'utf8'),meta={file,undoToExportMs:+(exportIssued-now).toFixed(2)};
 if(format==='csv')eqCheck(label,body,csvExpected(expected(changes).sessions),meta);
 else {const j=JSON.parse(body);eqCheck(label,data(j),expected(changes),{...meta,view:j.view})}
}
const count=Number(process.env.REPEAT||2);
for(const [size,method,nav] of [['desktop','mouse','close'],['phone','mouse','reload'],['compact','enter','close'],['short','enter','reload']]){
 for(let i=1;i<=count;i++)testcase('rapid-'+method+'-'+nav+'-'+i,size,async c=>{
  const [a,b]=await openMany(c,2);await Promise.all([edit(a),note(b)]);
  const V={notes:i%2?N:''};await Promise.all([putT(a),fill(b,'note-text',V.notes)]);
  const [sendA,sendB]=await Promise.all([armSave(a,false,method),armSave(b,true,method)]);
  const start=performance.now(),steps=[];
  async function send(p,hit,tab){
   const command=performance.now()-start;await hit();const navigate=performance.now()-start;
   if(nav==='close')await p.close();else await p.reload();
   steps.push({tab,command,navigate})
  }
  await Promise.all(i%2?[send(a,sendA,'time'),send(b,sendB,'note')]:[send(b,sendB,'note'),send(a,sendA,'time')]);
  current.timingMs=steps;
  const [u,v]=nav==='close'?await openMany(c,2):[a,b];const file=current.name+'-result';
  const saved=await download(u,file),orders=[[T,V],[V,T]],order=orders.findIndex(x=>eq(data(saved),expected(x)));
  current.order=['time then note','note then time'][order]||'other';
  eqCheck('rapid-save',order<0?data(saved):true,order<0?orders.map(x=>expected(x)):true,{file:file+'.json',view:saved.view});
  if(order<0){await download(v,current.name+'-other');return}
  const first=[orders[order][0]];
  await rapidUndo(u,v,i%2?'json':'csv','first-undo',first);
  await check(u,'first-undo-confirm',first);
  await rapidUndo(v,u,i%2?'csv':'json','second-undo',[]);
  await check(u,'second-undo-confirm');const q=await resume(c);await check(q,'reopen');
 });
}


for(const action of ['discard','revert','save'])testcase('late-editor-'+action,'desktop',async c=>{
 const [a,b,w]=await openMany(c,3);await edit(a);await putT(a);await check(w,'start',[],T);
 await edit(b);await fields(b,'late-open',T);await putW(b);await check(w,'both',[],{...T,...W});
 if(action==='revert'){await fill(a,'start',seed.start);await finish(a,'close')}else await finish(a,action);
 const keep=action==='save'?[T]:[];
 await check(w,'after-action',keep,W);
 await fields(b,'untouched-time',action==='save'?{...T,...W}:W);
 if(action==='discard')await layout(b,'stale-time');
 await finish(b);await check(w,'b-save',[...keep,W]);const q=await resume(c);await check(q,'after-reopen',[...keep,W]);
 await undo(q);await check(q,'undo',keep);
});
testcase('late-session-notes','desktop',async c=>{
 const [a,b,w]=await openMany(c,3);await edit(a);await fill(a,'notes',N);await check(w,'draft',[],{notes:N});
 await edit(b);await fields(b,'late-open',{notes:N});await putT(b);
 await finish(a,'discard');await check(w,'discard',[],T);
 await fields(b,'untouched-notes',T);await finish(b);await check(w,'b-save',[T]);
 const q=await resume(c);await check(q,'after-reopen',[T]);
});
for(const isNote of [false,true])for(const action of ['discard','save','close']){
 testcase('other-resumed-'+(isNote?'handover-':'session-')+action,'desktop',async c=>{
  const [a,b,w]=await openMany(c,3),openField=isNote?note:edit;
  const field=isNote?'note-text':'notes',local='  第二頁內容\n  café  ';
  await openField(a);await fill(a,field,N);await finish(a,'close',isNote);
  await Promise.all([openField(a),openField(b)]);
  await fields(a,'first-open',{notes:N},isNote);await fields(b,'second-open',{notes:N},isNote);
  await fill(b,field,local);
  await check(w,'newer',[],isNote?{}:{notes:local},isNote?local:undefined);
  await finish(a,action,isNote);
  await check(w,'a-done',[],isNote?{}:{notes:local},isNote?local:undefined);
  await fields(b,'second-form',{notes:local},isNote);
  await finish(b,'close',isNote);const q=await resume(c);
  await check(q,'reopened',[],isNote?{}:{notes:local},isNote?local:undefined);
  await openField(q);await fields(q,'reopened-form',{notes:local},isNote);await finish(q,'save',isNote);
  await check(q,'saved',[{notes:local}]);await undo(q);await check(q,'undo')
 })
}
for(const action of ['discard','edit','move'])testcase('crew-'+action,'desktop',async c=>{
 const [a,b,w]=await openMany(c,3);await edit(a);
 const checkbox=(p,v)=>p.locator('input[name=volunteer][value="'+v+'"]');
 await checkbox(a,'p3').check();await putT(a);await check(w,'a-draft',[],{...T,volunteers:['p1','p3']});
 await edit(b);await putW(b);eqCheck('resumed-checkbox',await checkbox(b,'p3').isChecked(),true);
 const patch={...W};
 if(action==='edit'){await checkbox(b,'p2').check();patch.volunteers=['p1','p2','p3']}
 if(action==='move'){await click(b,'#use-slot');patch.start=await b.locator('#start').inputValue();patch.end=await b.locator('#end').inputValue()}
 await finish(a,'discard');await check(w,'a-discarded',[],patch);
 await fields(b,'pending',patch);eqCheck('correct-crew',await checkbox(b,'p3').isChecked(),action==='edit');
 await finish(b);await check(w,'b-saved',[patch]);await undo(w);await check(w,'undo');
});
for(const isNote of [false,true])testcase('withdraw-then-reintroduce-'+(isNote?'note':'session'),'compact',async c=>{
 const [a,b,w]=await openMany(c,3),openField=isNote?note:edit,field=isNote?'note-text':'notes';
 await openField(a);await fill(a,field,H);await openField(b);await fields(b,'both',{notes:H},isNote)
 await finish(a,'discard',isNote);await check(w,'discard');await fields(b,'reset',{},isNote)
 await openField(a);await fill(a,field,F);await check(w,'second',[],isNote?{}:{notes:F},isNote?F:undefined);
 await fields(b,'clean',{},isNote);await finish(b,'save',isNote);
 await check(w,'b-save',[],isNote?{}:{notes:F},isNote?F:undefined);
 await finish(a,'save',isNote);await check(w,'a-save',[{notes:F}]);await undo(w);await check(w,'undo')
});
serverRun(main).catch(e=>{console.error(e);process.exitCode=1});
