const fs=require('node:fs');
const {isDeepStrictEqual:equal}=require('node:util');
const {run}=require('./common.cjs');
const orig=require('./03-format/baseline.json');
const titles=orig.sessions.map(s=>s.title);
const sessions=(...changes)=>{const rows=structuredClone(orig.sessions);for(const [n,values] of changes)Object.assign(rows[n-1],values);return rows};
const full=(rows=orig.sessions,steps=[],sessionDrafts=[],noteDrafts=[])=>({...orig,sessions:rows,history:orig.history.concat(steps),sessionDrafts,noteDrafts});
function test(label,suites){return run(label,async api=>{
 const {page,context,dir,log,write,f,shot}=api,results=[],downloaded=[];
 let part='';const value=(name,data)=>write(part+'-'+name,data);
 const check=(field,actual,expected)=>{
   let fail=0;
   function compare(a,b,k){if(equal(a,b))return;if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)){for(const x of new Set([...Object.keys(a),...Object.keys(b)]))compare(a[x],b[x],k+'.'+x);return}fail++;log('diff',part,field,k,{actual:a,expected:b})}
   compare(actual,expected,'$');results.push({case:part,field,ok:fail===0,differences:fail});if(fail)console.log('DIFF',part,field,fail);
 };
 const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'});
 const hit=async(p,x)=>p.viewportSize().width<500?x.tap():x.click();
 const act=(p,name)=>hit(p,button(p,name)),txt=(p,name)=>p.getByText(name,{exact:true});
 const field=(p,name)=>p.getByLabel(name,{exact:true});
 const focusEditor=(p,n=1,notes=false)=>p.getByRole('article').filter({has:p.getByRole('heading',{name:typeof n==='number'?titles[n-1]:n,exact:false})}).getByRole('button',{name:notes?/notes?|handover/i:/^Edit (?!notes)|^Resume draft for /});
 const edit=async (p,n=1,notes=false)=>{log('open',part,n,notes);await hit(p,focusEditor(p,n,notes))};
 const note=(p,n)=>edit(p,n,true);
 const details=async p=>{if(!await field(p,'Workbench').isVisible())await hit(p,txt(p,'Session details & notes'))};
 async function fill(p,name,v){log('fill',part,name,v);if(['Workbench','Session name','Session notes'].includes(name))await details(p);if(p.viewportSize().width<500)await hit(p,field(p,name));await field(p,name).fill(v)}
 const close=(p,notes=false)=>act(p,notes?'Close notes':'Close editor and keep draft');
 const drop=p=>act(p,'Discard'),save=(p,notes=false)=>act(p,notes?'Save note':'Save'),undo=p=>act(p,'Undo last change');
 const screen=(p,id,full=false)=>shot(p,part+'-'+id,full);
 const menu=async (p,entry)=>{if(!await button(p,entry).isVisible())await hit(p,txt(p,'Files'))};
 async function get(p,n,ext='json'){
  const entry=ext==='json'?'Save workspace (.json)':'Spreadsheet (.csv)',dest=part+'-'+n+'.'+ext;
  await menu(p,entry);
  const [dl]=await Promise.all([p.waitForEvent('download'),act(p,entry)]);
  await dl.saveAs(f(dest));const name=dl.suggestedFilename();downloaded.push({dest,name});log('download',dest,name);
  if(ext==='json')return JSON.parse(fs.readFileSync(f(dest),'utf8'));
 }
 async function pair(p,n,expect,screenToo=true){
  const j=await get(p,n);await get(p,n,'csv');if(screenToo)await screen(p,n);
  if(expect)check(n,j,expect);return j;
 }
 async function upload(p,file){const entry='Open workspace…';await menu(p,entry);const [fc]=await Promise.all([p.waitForEvent('filechooser'),act(p,entry)]);await fc.setFiles(f(part+'-'+file+'.json'))}
 const kit={...api,orig,titles,sessions,full,check,value,button,hit,act,txt,field,focusEditor,edit,note,details,fill,close,drop,save,undo,screen,get,pair,upload};
 for(const [name,test] of Object.entries(suites)){
  part=name;log('start',part);
  try{await test(kit);log('done',part);console.log('DONE',part)}
  catch(e){
   log('exception',part,e.stack);results.push({case:part,error:e.message});console.error(part,String(e.message).slice(0,550));process.exitCode=1;
   let i=0;for(const c of api.browser.contexts())for(const p of c.pages())try{await screen(p,'exception'+ ++i)}catch{}
  }finally{
   write('checks.json',results);write('downloads.json',downloaded);
   for(const c of api.browser.contexts())await c.close();
  }
 }
})}
module.exports={test,orig,titles,sessions,full};
