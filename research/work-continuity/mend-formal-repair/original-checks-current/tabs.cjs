const {launch,snap,dump,storage,aria,chromium,fs,path,planKey,nk,sk,ui,field,dialog,equal,desktop,mobile,sets,parse,stored,draftValue,getFormal,count,match,box,button,saveButton,activate,open,write,save,discard,onePage,exportFile,importFile,stage,runCase}=require('./ops.cjs');
const pairs=[['note-shift',0,1],['shift-note',1,0],['note-note',0,2],['shift-shift',1,3]];
async function test(ctx,[name,i,j]){
 return runCase(name,ctx,async({c,url,check,result})=>{
 const a=sets[i],b=sets[j];result.inputs.push(a,b);
 const A=await onePage(c,url),B=await onePage(c,url);
 const base=(await stage(name+'-baseline',A)).plan;
 check('Baseline: six sessions and existing undo history',base.sessions.length===6&&base.history.length>0,{history:base.history.length});
 await open(A,a);await open(B,b);await write(A,a);const first=await stage(name+'-A-draft',A);
 check('First draft persists alone',match(first,[a])&&equal(first.plan,base));
 await write(B,b);const both=await stage(name+'-B-draft',B);
 check('Second draft coexists with first, original plan/history retained',match(both,[a,b])&&equal(both.plan,base));
 await A.keyboard.insertText('!');const a2={...a,value:a.value+'!'};result.inputs.push(a2);const updated=await stage(name+'-A-updated',A);
 check('Editing A again preserves B',match(updated,[a2,b])&&equal(updated.plan,base));
 const viewer=await onePage(c,url);
 const see=await stage(name+'-reader',viewer);check('Fresh page shows both Resume actions',await button(viewer,a,true).isVisible()&&await button(viewer,b,true).isVisible()&&match(see,[a2,b]));
 if(i===0&&j===1)await snap(viewer,'06-pair-drafts');
 await viewer.close();
 await save(A,a2);
 const savedA=await stage(name+'-A-saved',A);
 check('A saves while B stays a draft',getFormal(savedA.plan,a2)===a2.value&&match(savedA,[b])&&equal(savedA.plan.history,[...base.history,base.sessions]),{history:savedA.plan.history.length});
 if(i===0&&j===1)await snap(A,'07-A-saved');
 await save(B,b);
 const savedB=await stage(name+'-B-saved',B);
 const final=await onePage(c,url); const after=await stage(name+'-fresh-final',final);
 if(i===0&&j===1){await snap(final,'08-after-two-saves');await exportFile(final,'note-shift-saved-download')}
 check('A and B both survive two official saves and reopen',getFormal(after.plan,a2)===a2.value&&getFormal(after.plan,b)===b.value&&count(after)===0&&equal(after,savedB),{A:getFormal(after.plan,a2),B:getFormal(after.plan,b)});
 check('History contains both commits and the preexisting snapshot',equal(after.plan.history,[...base.history,base.sessions,savedA.plan.sessions]),{actual:after.plan.history.length,expected:base.history.length+2});
 await ui(final,'Undo last change').click();const undone=await stage(name+'-undo',final);
 check('One Undo reverts only B and retains A',equal(undone.plan,savedA.plan),{A:getFormal(undone.plan,a2),B:getFormal(undone.plan,b)});
 })
}
launch(async ctx=>{for(let i=0;i<pairs.length;i+=2)await Promise.all(pairs.slice(i,i+2).map(p=>test(ctx,p)))});

