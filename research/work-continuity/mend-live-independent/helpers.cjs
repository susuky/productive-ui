const {run,snapshot,shot,write,btn,log,dest,rev,assert}=require('./driver.cjs')
const fs=require('node:fs')
const hold='HOLD\n繁中便箋',temp='TEMP',final='FINAL',spaced='  首行保留  \n\n  第三行　 \n ',time='12:38'
const dlg=p=>p.getByRole('dialog'), start=p=>p.getByRole('textbox',{name:'Starts'}), field=p=>p.getByRole('textbox',{name:'Session notes'}), note=p=>p.getByRole('textbox',{name:'Handover notes'}), details=p=>p.getByText('Session details & notes',{exact:true}), openS=p=>btn(p,/^(Edit|Resume draft for) Chairs/), openN=p=>btn(p,/^Edit notes for Chairs/)
const wait=(p,ms=125)=>p.waitForTimeout(ms)
const press=async(p,label)=>{await btn(p,label).click()}
const xS=p=>press(p,'Close editor and keep draft'), xN=p=>press(p,'Close notes'),saveS=p=>press(p,'Save'),saveN=p=>press(p,'Save note'),discard=p=>press(p,'Discard'),undo=p=>press(p,'Undo last change')
const expand=async p=>{if(!await field(p).isVisible()) await details(p).click()}
async function edit(p,when,text){await openS(p).click();if(when!==undefined)await start(p).fill(when);if(text!==undefined){await expand(p);await field(p).fill(text)}}
async function jot(p,text){await openN(p).click();if(text!==undefined)await note(p).fill(text)}
async function files(p){if(!await btn(p,'Save workspace (.json)').isVisible())await p.getByText('Files',{exact:true}).click()}
async function download(p,id){await files(p)
const promise=p.waitForEvent('download');await press(p,'Save workspace (.json)');const d=await promise;await d.saveAs(dest(id+'.json'))
const data=JSON.parse(fs.readFileSync(dest(id+'.json'),'utf8')); log('download',{id,name:d.suggestedFilename(),view:data.view,note:data.sessions[3].notes,time:data.sessions[3].start,history:data.history.length,drafts:[data.sessionDrafts,data.noteDrafts]});return data}
async function loadFile(p,id,snap){await files(p); const job=p.waitForEvent('filechooser')
await press(p,'Open workspace…');await(await job).setFiles(dest(id+'.json'));await btn(p,'Open workspace').waitFor()
if(snap)await snapshot(p,snap+'-preview');await press(p,'Open workspace');await dlg(p).waitFor({state:'hidden'});log('import',{from:id})}
const record=(original,patch)=>original.map(r=>r.id==='s4'?{...r,...patch}:r)
const shared=({view,...rest})=>rest
const expected=(base,transactions=[],session,note)=>{const w=structuredClone(shared(base));for(const t of transactions){if(t==='undo'){w.sessions=w.history.pop()}else {w.history.push(w.sessions);w.sessions=record(w.sessions,t)}}
w.sessionDrafts=session?[['s4',session]]:[];w.noteDrafts=note!==undefined?[['s4',note]]:[];return w}
const check=(id,got,want)=>{try{assert.deepEqual(got,want);log('pass',{id});return true}catch(e){write(id+'-difference.json',{got,want,error:e.message});log('failure',{id,reason:e.message.slice(0,500)});console.log('FAIL',id,e.message.slice(0,350));return false}}
async function verify(p,id,base,...args){const data=await download(p,id);check(id,shared(data),expected(base,...args));return data}
async function reload(p){await p.reload();await wait(p,95)}
async function checkS(p,id,when,text){await edit(p);await expand(p);check(id+'-resume-session',[await start(p).inputValue(),await field(p).inputValue()],[when,text])}
async function checkN(p,id,text){await jot(p);check(id+'-resume-note',await note(p).inputValue(),text)}
const allchecks=async(via,cases,concurrency=2)=>{const results=[];let i=0
async function one(){while(i<cases.length){const [id,fn,w,h]=cases[i++],ctx=await via.context(w,h)
const row={id};let p;log('case-start',{id});try{p=await via.page(ctx);await fn(p,id,ctx);row.completed=true}catch(e){row.completed=false;row.error=e.stack;log('broken-step',{id,reason:e.stack});console.log('ERROR',id,e.message.slice(0,350));for(const [n,pg]of ctx.pages().entries())await snapshot(pg,id+'-error-'+n).catch(()=>{})}finally{await ctx.close();results.push(row);log('case-end',row)}}}
await Promise.all(Array.from({length:concurrency},one));write('cases.json',results);const ev=fs.readFileSync(dest('events.jsonl'),'utf8').trim().split('\n').map(JSON.parse)
const counts=Object.fromEntries(['pass','failure','broken-step','download','import','pageerror','console'].map(k=>[k,ev.filter(x=>x.event===k).length]));write('counts.json',counts);console.log(counts);if(counts.failure||counts['broken-step']||counts.pageerror)process.exitCode=1}
module.exports={run,snapshot,shot,write,btn,log,dest,rev,assert,hold,temp,final,spaced,time,dlg,start,field,note,details,openS,openN,wait,press,xS,xN,saveS,saveN,discard,undo,expand,edit,jot,files,download,loadFile,record,shared,expected,check,verify,reload,checkS,checkN,allchecks}

