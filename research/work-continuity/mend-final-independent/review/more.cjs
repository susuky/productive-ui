const {test,orig,titles,sessions,full}=require('./controls2.cjs');
const s=orig.sessions;
function inherited(mode){return async({context,page,edit,note,fill,save,drop,close,undo,pair,screen,check,field,hit,button,log,value,details})=>{
 const ctx=await context(),a=await page(ctx),b=await page(ctx);
 await edit(a,2);await fill(a,'Session notes','未核准的 Session notes');await close(a);
 await pair(b,'old',full(s,[],[['s2',{notes:'未核准的 Session notes'}]]));await edit(b,2);await details(b);
 check('B-inherits',await field(b,'Session notes').inputValue(),'未核准的 Session notes');await screen(b,'inherited');
 await edit(a,2);if(mode==='discard')await drop(a);else{await fill(a,'Session notes',s[1].notes);await close(a)}
 await pair(a,'revoked',orig);await screen(b,'after-revoke');await fill(b,'Workbench','B 試衣間');await screen(b,'prior-save');await save(b);
 await pair(b,'B-saved',full(sessions([2,{station:'B 試衣間'}]),[s]));await undo(a);await pair(a,'undo',orig);
}}
function handover(mode){return async({context,page,edit,note,fill,save,drop,close,undo,pair,screen,check,field,hit,button,log,value,details,act})=>{
 const ctx=await context(),a=await page(ctx);
 await note(a,2);await fill(a,'Handover notes','撤回草稿');await close(a,true);
 const b=await page(ctx);await act(b,'Resume 1 draft');await screen(b,'via-banner');
 check('B inherited',await field(b,'Handover notes').inputValue(),'撤回草稿');
 await note(a,2);if(mode==='discard')await drop(a);else{await fill(a,'Handover notes',s[1].notes);await close(a,true)}
 await pair(a,'withdrawn',orig);await screen(b,'before');
 if(await button(b,'Save note').isEnabled())await save(b,true);else await close(b,true);
 await pair(b,'B-unchanged',orig);
}}
async function mixed({context,page,edit,note,fill,save,drop,close,undo,pair,screen,check,field,hit,button,log,value,details}){
 const ctx=await context(),a=await page(ctx),b=await page(ctx);
 await edit(a,2);await note(b,2);await fill(a,'Session notes','A draft session');await fill(b,'Handover notes','B draft handover');
 await save(b,true);const first=sessions([2,{notes:'B draft handover'}]);await pair(b,'B',full(first,[s],[['s2',{notes:'A draft session'}]]));await screen(a,'A-open');
 await save(a);await pair(a,'A',full(sessions([2,{notes:'A draft session'}]),[s,first]));await undo(b);await pair(b,'undo-A',full(first,[s]));await undo(a);await pair(a,'undo-B',orig)
}
async function legacy({context,page,baseline,edit,note,fill,save,drop,close,undo,pair,screen,check,field,hit,button,log,value,details,upload,act}){
 const ctx=await context(),a=await page(ctx,baseline);await edit(a,3);await fill(a,'Workbench','Legacy 3');await save(a);
 await edit(a,5);await fill(a,'Session notes','Old session');await close(a);await note(a,1);await fill(a,'Handover notes','Old handover');await close(a,true);
 const first=sessions([3,{station:'Legacy 3'}]),ds=[['s5',{notes:'Old session'}]],dn=[['s1','Old handover']];
 const j=await pair(a,'export',full(first,[s],ds,dn));await ctx.close();
 const q=await page(await context());await upload(q,'export');await button(q,'Open workspace').waitFor();await screen(q,'confirm');await act(q,'Open workspace');
 await pair(q,'received',j);await note(q,1);await fill(q,'Handover notes','New handover');await save(q,true);
 await pair(q,'new',full(sessions([3,{station:'Legacy 3'}],[1,{notes:'New handover'}]),[s,first],ds));await undo(q);await pair(q,'undo',full(first,[s],ds));
}
test('11-more',{discard:inherited('discard'),restore:inherited('restore'),noteDrop:handover('discard'),noteRestore:handover('restore'),mixed,legacy})
