const {launch,snap,dump,storage,aria,chromium,fs,path,planKey,nk,sk,ui,field,dialog,equal,desktop,mobile,sets,parse,stored,draftValue,getFormal,count,match,box,button,saveButton,activate,open,write,save,discard,onePage,exportFile,importFile,stage,runCase}=require('./ops.cjs');
const viewports=[[390,844],[320,640],[320,480]];
async function probe(ctx,[w,h]){
 const name='touch-'+w+'x'+h;
 return runCase(name,ctx,async({c,url,check,result})=>{
 const a=sets[0],b=sets[1];result.inputs=[a,b];let p=await onePage(c,url);const base=await stage(name+'-base',p);await snap(p,name+'-home');
 async function record(tag){
  const view=await p.evaluate(()=>({width:document.documentElement.scrollWidth,height:window.innerHeight,footer:[...document.querySelectorAll('dialog[open] button')].filter(b=>['Save','Save note','Cancel','Discard'].includes(b.innerText.trim())).map(b=>({label:b.innerText.trim(),bounds:b.getBoundingClientRect().toJSON()}))}));
  check(tag+' viewport and visible bottom actions',view.width<=w&&view.footer.length===2&&view.footer.every(({bounds:r})=>r.top>=0&&r.bottom<=h&&r.left>=0&&r.right<=w),view);await snap(p,name+'-'+tag);await stage(name+'-'+tag,p)
 }
 await ui(p,'Notes for '+a.name).tap();await open(p,a,false,true);await write(p,a,true);await record('new-note');await ui(p,'Close notes').tap();
 await open(p,b,false,true);await write(p,b,true);await record('new-shift');await p.close();
 p=await onePage(c,url);const both=await stage(name+'-both',p);await snap(p,name+'-both');check('Reopen both drafts and preserve plan/history',match(both,[a,b])&&equal(both.plan,base.plan));
 await open(p,b,true,true);await record('resumed-shift');const value=await box(p,b).inputValue();check('Resume shift',value===b.value,value);await ui(p,'Discard').tap();await dialog(p).waitFor({state:'hidden'});const left=await stage(name+'-left',p);check('Discard shift leaves note and originals',match(left,[a])&&equal(left.plan,base.plan));
 await open(p,a,true,true);await record('resumed-note');check('Resume note',await box(p,a).inputValue()===a.value);await save(p,a,true);const done=await stage(name+'-saved',p);check('Save note',getFormal(done.plan,a)===a.value&&count(done)===0);await ui(p,'Undo last change').tap();
 const undo=await stage(name+'-undo',p);check('Undo restores six records and history',equal(undo.plan,base.plan));
 await importFile(p,'workspace-native',true,name+'-import');await snap(p,name+'-imported');const from=await stage(name+'-imported',p);const orig=JSON.parse(fs.readFileSync('raw/workspace-native.json'));check('Tap through import',match(from,sets)&&equal(from.plan,{sessions:orig.sessions,history:orig.history}));
 await open(p,b,true,true);await save(p,b,true);const committed=await stage(name+'-committed',p);check('Save imported shift retains three other drafts',getFormal(committed.plan,b)===b.value&&match(committed,[a,sets[2],sets[3]]));await ui(p,'Undo last change').tap();const reverted=await stage(name+'-reverted',p);check('Undo after shift restores imported plan',equal(reverted.plan,from.plan));
 const {data}=await exportFile(p,name+'-download',true);check('Download by touch',equal(data.sessions,reverted.plan.sessions)&&equal(data.history,reverted.plan.history)&&equal(data.noteDrafts,reverted.notes)&&equal(data.sessionDrafts,reverted.shifts));
 },mobile(w,h));
}
launch(async ctx=>{await Promise.all(viewports.map(size=>probe(ctx,size)))});

