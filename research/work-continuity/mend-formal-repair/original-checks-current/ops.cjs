const {launch,snap,dump,storage,aria}=require('./helper.cjs');
const {chromium}=require('playwright'),fs=require('fs'),util=require('util'),path=require('path');
const planKey='mend-saturday-plan-v1',nk='mend-note-drafts-v1',sk='mend-session-drafts-v1';
const ui=(p,name)=>p.getByRole('button',{name,exact:true});
const field=(p,name)=>p.getByRole('textbox',{name,exact:true});
const fileButton=p=>p.getByText('Files',{exact:true});
const dialog=p=>p.getByRole('dialog');
const equal=util.isDeepStrictEqual;
const desktop={viewport:{width:1440,height:900}};
const mobile=(width,height)=>({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
const sets=[
 {id:'s1',name:'Toasters & kettles',type:'note',value:'週六 09:10，帶備用電池。A'},
 {id:'s3',name:'Bikes back on the road',type:'shift',value:'Courtyard gate B'},
 {id:'s4',name:'Chairs, stools & small fixes',type:'note',value:'請在 13:15 回收椅子。C'},
 {id:'s5',name:'Lamps & little electronics',type:'shift',value:'North table D'}
];
const parse=s=>({plan:JSON.parse(s.local[planKey]||'null'),notes:JSON.parse(s.local[nk]||'[]'),shifts:JSON.parse(s.local[sk]||'[]')});
const stored=(x,r)=>(r.type==='note'?x.notes:x.shifts).find(([id])=>id===r.id)?.[1];
const draftValue=(x,r)=>r.type==='note'?stored(x,r):stored(x,r)?.station;
const getFormal=(plan,r)=>plan.sessions.find(v=>v.id===r.id)[r.type==='note'?'notes':'station'];
const count=x=>x.notes.length+x.shifts.length;
const match=(x,rs)=>count(x)===rs.length&&rs.every(r=>draftValue(x,r)===r.value);
const box=(p,r)=>field(p,r.type==='note'?'Handover notes':'Workbench');
const button=(p,r,resume=false)=>ui(p,(resume?'Resume draft for ':r.type==='note'?'Edit notes for ':'Edit ')+r.name);
const saveButton=(p,r)=>ui(p,r.type==='note'?'Save note':'Save');
async function activate(l,touch=false){if(touch)await l.tap();else await l.click()}
async function open(p,r,resume=false,touch=false){await activate(button(p,r,resume),touch); await dialog(p).waitFor(); if(r.type==='shift'&&!await box(p,r).isVisible())await activate(p.getByText('Session details & notes',{exact:true}),touch)}
async function write(p,r,touch=false){const b=box(p,r); await activate(b,touch);await p.keyboard.press('Control+A');await p.keyboard.insertText(r.value)}
async function save(p,r,touch=false){await activate(saveButton(p,r),touch);await dialog(p).waitFor({state:'hidden'})}
async function discard(p,r,touch=false){const d=ui(p,'Discard');const control=await d.isVisible()?'Discard':'Cancel';await activate(ui(p,control),touch);await p.waitForTimeout(100);return control}
async function onePage(c,url){const p=await c.newPage();p.setDefaultTimeout(2700); await p.goto(url,{waitUntil:'load'});await p.getByRole('article').first().waitFor();return p}
async function exportFile(p,name,touch=false){
  await activate(fileButton(p),touch);const wait=p.waitForEvent('download');await activate(ui(p,'Save workspace (.json)'),touch);const d=await wait;await d.saveAs('raw/'+name+'.json');return {file:d.suggestedFilename(),data:JSON.parse(fs.readFileSync('raw/'+name+'.json','utf8'))}
}
async function importFile(p,name,touch=false,shot=''){
  await activate(fileButton(p),touch);const wait=p.waitForEvent('filechooser');await activate(ui(p,'Open workspace…'),touch);await (await wait).setFiles('raw/'+name+'.json');const action=ui(p,'Open workspace');await action.waitFor();if(shot)await snap(p,shot);await activate(action,touch);await dialog(p).waitFor({state:'hidden'})
}
async function stage(name,p){
  const state=await storage(p); const tree=await aria(p);
  const view=await p.evaluate(()=>({viewport:[innerWidth,innerHeight],width:document.documentElement.scrollWidth,focus:document.activeElement?.getAttribute('aria-label')||document.activeElement?.tagName,buttons:[...document.querySelectorAll('dialog[open] button')].map(n=>({name:n.getAttribute('aria-label')||n.innerText,rect:n.getBoundingClientRect().toJSON()}))}));dump(name,{state,tree,view});return parse(state)
}
async function runCase(name,ctx,body,options=desktop){
 const {browser,url}=ctx;const c=await browser.newContext(options);let result={name,browser:browser.version(),checks:[],inputs:[],errors:[]};c.on('page',p=>p.on('pageerror',e=>result.errors.push(e.message)));
 const check=(label,pass,details)=>{result.checks.push({label,pass:Boolean(pass),details});dump(name+'-result',result)};
 try{await body({c,url,check,result})}catch(e){result.errors.push(e.stack);for(const [i,p] of c.pages().entries())try{await stage(name+'-error-'+i,p);await snap(p,name+'-error-'+i)}catch{}}
 finally{await c.close();result.pass=!result.errors.length&&result.checks.every(a=>a.pass); dump(name+'-result',result); console.log(name,result.pass?'PASS':'FAIL',JSON.stringify(result.checks.filter(x=>!x.pass)),result.errors.join(' '))}
 return result
}
module.exports={launch,snap,dump,storage,aria,chromium,fs,path,planKey,nk,sk,ui,field,dialog,equal,desktop,mobile,sets,parse,stored,draftValue,getFormal,count,match,box,button,saveButton,activate,open,write,save,discard,onePage,exportFile,importFile,stage,runCase};

