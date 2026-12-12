const {launch,snap,dump,storage,aria,chromium,fs,path,planKey,nk,sk,ui,field,dialog,equal,desktop,mobile,sets,parse,stored,draftValue,getFormal,count,match,box,button,saveButton,activate,open,write,save,discard,onePage,exportFile,importFile,stage,runCase}=require('./ops.cjs');
launch(async ctx=>{
 const seeds=[];const baseline=[];
 for(let t=0;t<2;t++){
 await runCase('seed-'+t,ctx,async({c,url,check,result})=>{
   const p=await onePage(c,url);const before=await stage('seed-'+t+'-baseline',p);baseline.push(before.plan);
   const input=sets.slice(t*2,t*2+2);result.inputs=input;
   for(const r of input){await open(p,r);await write(p,r);await p.keyboard.press('Escape');await dialog(p).waitFor({state:'hidden'})}
   const got=await stage('seed-'+t+'-after-UI',p);const values=(await storage(p)).local;
   seeds[t]={[nk]:values[nk],[sk]:values[sk]};dump('seed-'+t+'-native-values',seeds[t]);
   check('Two drafts created with real input, formal schedule and history unchanged',match(got,input)&&equal(got.plan,before.plan))
 })
 }
 for(const order of [[0,1],[1,0]]){
 const which='upgrade-'+order.join('-');await runCase(which,ctx,async({c,url,check,result})=>{
 const pages=[await c.newPage(),await c.newPage()];result.inputs={order,seeds};
 for(let i=0;i<2;i++){
  const p=pages[i];await p.goto(url+'sample.json');await p.evaluate(data=>{for(const [k,v] of Object.entries(data))sessionStorage.setItem(k,v)},seeds[i]);const old=await storage(p);dump(which+'-pre-tab'+i,old);check('Tab '+i+' starts with its own original array strings',equal(old.session,seeds[i])&&Object.keys(old.local).length===0)
 }
 for(const [step,i] of order.entries()){
  const p=pages[i];await p.goto(url);await p.getByRole('article').first().waitFor();const x=await stage(which+'-step-'+step,p);
  check('Upgrade step '+(step+1)+' has all drafts migrated to date and baseline history',match(x,step?sets:sets.slice(i*2,i*2+2))&&equal(x.plan,baseline[0]),{notes:x.notes,shifts:x.shifts,session:(await storage(p)).session})
 }
 await Promise.all(pages.map(p=>p.close()));
 const q=await onePage(c,url);const all=await stage(which+'-reopen',q);await snap(q,which+'-reopen');check('All four drafts survive closing both old tabs',match(all,sets)&&equal(all.plan,baseline[0]));
 for(const r of sets){await open(q,r,true);const value=await box(q,r).inputValue();check('Resume migrated '+r.id,value===r.value,value);await q.keyboard.press('Escape');await dialog(q).waitFor({state:'hidden'})}
 });
 }
});

