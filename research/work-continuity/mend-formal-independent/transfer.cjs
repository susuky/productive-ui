const {launch,snap,dump,storage,aria,chromium,fs,path,planKey,nk,sk,ui,field,dialog,equal,desktop,mobile,sets,parse,stored,draftValue,getFormal,count,match,box,button,saveButton,activate,open,write,save,discard,onePage,exportFile,importFile,stage,runCase}=require('./ops.cjs');
launch(async ctx=>{
 const name='transfer';const [a,b,d,e]=sets;
 const official={id:'s6',name:'Last fixes & a second look',type:'note',value:'Exported official change / 16:05'};
 const out='workspace-native';let original;
 await runCase(name+'-source',ctx,async({c,url,check,result})=>{
 result.inputs=[official,...sets];const p=await onePage(c,url),base=await stage(name+'-source-before',p);
 await open(p,official);await write(p,official);await save(p,official);
 for(const r of sets){await open(p,r);await write(p,r);await p.keyboard.press('Escape');await dialog(p).waitFor({state:'hidden'})}
 original=await stage(name+'-source-edited',p);
 const {file,data}=await exportFile(p,out);result.download=file;
 check('Source original six and undo history preserved through edits',original.plan.sessions.length===6&&getFormal(original.plan,official)===official.value&&equal(original.plan.history,[...base.plan.history,base.plan.sessions]));
 check('Native download matches sessions, history and four drafts',match(original,sets)&&equal(original.plan,{sessions:data.sessions,history:data.history})&&equal(original.notes,data.noteDrafts)&&equal(original.shifts,data.sessionDrafts),{file});
 });
 await runCase(name+'-target',ctx,async({c,url,check,result})=>{
 const p=await onePage(c,url);const base=await stage(name+'-target-fresh',p);check('Destination fresh',getFormal(base.plan,official)!==official.value&&count(base)===0);await importFile(p,out,false,'transfer-preview');
 await p.reload();const got=await stage(name+'-target-imported',p);await snap(p,'transfer-imported');check('Import/reload matches source',equal(got,original));
 let expected=original;
 for(const [r,remaining] of [[a,[b,d,e]],[b,[d,e]]]){
 await open(p,r,true);const value=await box(p,r).inputValue();check('Resumed '+r.id,value===r.value,value);const updated={...r,value:r.value+' / confirmed'};result.inputs.push(updated);await write(p,updated);await save(p,r);
 const after=await stage(name+'-target-save-'+r.id,p);check('Save '+r.id+' commits resumed edit, history and remaining drafts',getFormal(after.plan,r)===updated.value&&match(after,remaining)&&equal(after.plan.history,[...expected.plan.history,expected.plan.sessions]));
 expected=after;
 }
 for(const [id,expectedPlan] of [['s3',JSON.parse(fs.readFileSync('raw/transfer-target-save-s1.json')).state],['s1',JSON.parse(fs.readFileSync('raw/transfer-target-imported.json')).state],['s6',JSON.parse(fs.readFileSync('raw/transfer-source-before.json')).state]]){
 await ui(p,'Undo last change').click();const prev=await stage(name+'-target-undo-'+id,p);check('Undo '+id+' restores prior plan/history and unrelated drafts',equal(prev.plan,parse(expectedPlan).plan)&&match(prev,[d,e]),{history:prev.plan.history.length,drafts:count(prev)})
 }
 });
 for(const r of [a,b])await runCase('discard-'+r.type,ctx,async({c,url,check,result})=>{
 const p=await onePage(c,url);await importFile(p,out);await open(p,r,true);await snap(p,'discard-'+r.type+'-before');const control=await discard(p,r);result.action=control;const state=await stage('discard-'+r.type+'-after',p);await snap(p,'discard-'+r.type+'-after');
 check('Explicit Discard action',control==='Discard',control);await p.reload();const final=await stage('discard-'+r.type+'-reload',p);check('Only selected draft removed and original plan/history unchanged',equal(final.plan,original.plan)&&match(final,sets.filter(s=>s.id!==r.id)),{count:count(final),target:draftValue(final,r),beforeReload:count(state)})
 });
});

