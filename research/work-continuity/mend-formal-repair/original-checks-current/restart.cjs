const {launch,snap,dump,storage,aria,chromium,fs,path,planKey,nk,sk,ui,field,dialog,equal,desktop,mobile,sets,parse,stored,draftValue,getFormal,count,match,box,button,saveButton,activate,open,write,save,discard,onePage,exportFile,importFile,stage,runCase}=require('./ops.cjs');
launch(async ctx=>{
 const root=fs.mkdtempSync(path.join(process.cwd(),'own-browser-'));
 let profile;const start=async()=>{profile=await chromium.launchPersistentContext(root,{...desktop,headless:true,acceptDownloads:true});return profile};
 let result=await runCase('restart',ctx,async({url,check,result})=>{
 const a=sets[0],b=sets[1];result.inputs=[a,b];
 const c=await start();const A=await onePage(c,url); const B=await onePage(c,url);const base=await stage('restart-before',A);
 await open(A,a);await open(B,b);await write(A,a);await write(B,b);
 await c.close();profile=null;
 const c2=await start();const R=await onePage(c2,url);const after=await stage('restart-after',R);
 check('Browser exit with both editors open, restart in same profile restores both drafts and original history',match(after,[a,b])&&equal(base.plan,after.plan));
 await snap(R,'restart-after');
 for(const r of [a,b]){await open(R,r,true);check('Reopened '+r.id+' displays exact content',await box(R,r).inputValue()===r.value);await R.keyboard.press('Escape');await dialog(R).waitFor({state:'hidden'})}
 await c2.close();profile=null;
 });
 if(profile)await profile.close();fs.rmSync(root,{recursive:true,force:true});
});

