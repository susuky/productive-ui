const {launch,snap,dump,storage,aria,chromium,fs,path,planKey,nk,sk,ui,field,dialog,equal,desktop,mobile,sets,parse,stored,draftValue,getFormal,count,match,box,button,saveButton,activate,open,write,save,discard,onePage,exportFile,importFile,stage,runCase}=require('./ops.cjs');
launch(async ctx=>{
 await runCase('older-download',ctx,async({c,url,check,result})=>{
   const A=await onePage(c,url);const B=await onePage(c,url);const a=sets[0],b=sets[1];result.inputs=[a,b];
   await open(A,a);await write(A,a);await A.keyboard.press('Escape');
   await open(B,b);await write(B,b);await B.keyboard.press('Escape');
   const both=await stage('older-download-drafts',A);
   const first=await exportFile(A,'older-download-drafts-native');check('Older tab exports both drafts',equal(first.data.noteDrafts,both.notes)&&equal(first.data.sessionDrafts,both.shifts),{notes:first.data.noteDrafts,shifts:first.data.sessionDrafts});
   await open(B,b,true);await save(B,b);
   const latest=await stage('older-download-saved',B);await stage('older-download-old-tab',A);
   const second=await exportFile(A,'older-download-saved-native');check('Older tab exports other tab’s saved change + history',equal(second.data.sessions,latest.plan.sessions)&&equal(second.data.history,latest.plan.history),{download:getFormal(second.data,b),saved:getFormal(latest.plan,b),downloadHistory:second.data.history.length,savedHistory:latest.plan.history.length});
   check('Older tab exports only remaining draft',equal(second.data.noteDrafts,latest.notes)&&equal(second.data.sessionDrafts,latest.shifts));
   await snap(A,'older-download-old-tab');await snap(B,'older-download-new-tab');
 });
 await runCase('older-discard',ctx,async({c,url,check,result})=>{
   const a=sets[0],b=sets[1];result.inputs=[a,b];const A=await onePage(c,url);const B=await onePage(c,url);const base=await stage('older-discard-base',A);
   await open(A,b);await open(B,a);await write(A,b);await write(B,a);await discard(A,b);
   const got=await stage('older-discard-after',A);check('Discard shift in older editor preserves other tab note draft and original history',match(got,[a])&&equal(base.plan,got.plan));await B.keyboard.press('Escape');
   const reader=await onePage(c,url);const final=await stage('older-discard-reopen',reader);check('Reopen shows only surviving draft',match(final,[a])&&equal(base.plan,final.plan)&&await button(reader,a,true).isVisible());
 });
});

