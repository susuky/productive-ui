const {launch,snap,dump,storage,aria,chromium,fs,path,planKey,nk,sk,ui,field,dialog,equal,desktop,mobile,sets,parse,stored,draftValue,getFormal,count,match,box,button,saveButton,activate,open,write,save,discard,onePage,exportFile,importFile,stage,runCase}=require('./ops.cjs');
launch(async ctx=>{
 await runCase('older-undo',ctx,async({c,url,check,result})=>{
  const A=await onePage(c,url), B=await onePage(c,url);const r=sets[1];result.inputs=[r];const base=await stage('older-undo-base',A);
  await open(B,r);await write(B,r);await save(B,r);const changed=await stage('older-undo-B-saved',B);
  check('Saved in B with previous history',getFormal(changed.plan,r)===r.value&&equal(changed.plan.history,[...base.plan.history,base.plan.sessions]));
  await ui(A,'Undo last change').click();const newpage=await onePage(c,url);const next=await stage('older-undo-reader',newpage);await snap(newpage,'older-undo-reader');
  check('A single Undo from earlier tab returns to initial six with old history intact',equal(next.plan,base.plan),{hadHistory:base.plan.history.length,now:next.plan.history.length,changed:base.plan.sessions.filter(x=>!equal(x,next.plan.sessions.find(y=>y.id===x.id))).map(x=>x.id)});
 });
 await runCase('older-open',ctx,async({c,url,check,result})=>{
  const A=await onePage(c,url), B=await onePage(c,url);const a=sets[0],b=sets[1];result.inputs=[a,b];
  await open(A,a);await write(A,a);await save(A,a);await B.waitForTimeout(750);await stage('older-open-B-before',B);
  await open(B,b);await write(B,b);await save(B,b);const fresh=await onePage(c,url);const final=await stage('older-open-fresh',fresh);
  check('B opens editor after A save, then commits B while preserving A',getFormal(final.plan,a)===a.value&&getFormal(final.plan,b)===b.value,{A:getFormal(final.plan,a),B:getFormal(final.plan,b)});
 });
});

