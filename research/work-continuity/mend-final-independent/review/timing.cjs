const {test,orig,titles,sessions,full}=require('./controls2.cjs');
const s=orig.sessions;
function simultaneous(num){return async({context,page,edit,note,fill,save,drop,close,undo,pair,screen,check,field,hit,button,log,value,details})=>{
 const ctx=await context(),a=await page(ctx),b=await page(ctx);
 await edit(a,1);await edit(b,num);await fill(a,'Workbench','檢修區 A');await fill(b,'Session notes','B 交班');
 const firstA=sessions([1,{station:'檢修區 A'}]),firstB=sessions([num,{notes:'B 交班'}]),both=sessions([1,{station:'檢修區 A'}],[num,{notes:'B 交班'}]);
 await Promise.all([save(a),save(b)]);
 await Promise.all([a.getByRole('dialog').waitFor({state:'hidden'}),b.getByRole('dialog').waitFor({state:'hidden'})]);
 const j=await pair(a,'saved');const aFirst=j.history.at(-1)?.[0]?.station==='檢修區 A',expected=aFirst?firstA:firstB;
 log('first observed from previous state',aFirst?'A':'B');check('joint-save',j,full(both,[s,expected]));
 await pair(b,'other',full(both,[s,expected]));await undo(b);await pair(b,'undo-later',full(expected,[s]));await undo(a);await pair(a,'undo-first',orig);
}}
function immediate(noteMode){return async({context,page,edit,note,fill,save,drop,close,undo,pair,screen,check,field,hit,button,log,value,details})=>{
 const ctx=await context(),a=await page(ctx),b=await page(ctx);
 await edit(b,1);await fill(b,'Workbench','未交付');await close(b);const drafts=[['s1',{station:'未交付'}]];
 await edit(a,2,noteMode);await fill(a,noteMode?'Handover notes':'Session notes','立即關頁測試');
 await save(a,noteMode);if(noteMode)await a.close();else await a.reload();await undo(b);await pair(b,'immediate',full(s,[],drafts));
 const c=await page(ctx);await pair(c,'again',full(s,[],drafts));
}}
test('12-timing',{same:simultaneous(1),different:simultaneous(3),note:immediate(true),session:immediate(false)})
