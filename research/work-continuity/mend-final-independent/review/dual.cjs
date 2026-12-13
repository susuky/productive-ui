const {test,orig,titles,sessions,full}=require('./controls.cjs');
const s=orig.sessions;
function dual(which){
 return async ({context,page,edit,fill,close,save,drop,undo,pair,screen,field,check,get,log})=>{
 const ctx=await context(),a=await page(ctx),b=await page(ctx);
 const num=which==='different'?3:1;
 const next=which==='collision'?'Workbench':'Starts',v=which==='collision'?'East B':num===3?'11:12':'09:42';
 await edit(a);await edit(b,num);
 await fill(a,'Workbench','South A');await fill(b,next,v);
 await screen(a,'A');await screen(b,'B');
 await save(a);
 const rowA=sessions([1,{station:'South A'}]),changeB=next==='Workbench'?{station:v}:{start:v},rowB=sessions([1,{station:'South A'}],[num,changeB]);
 await pair(a,'save-A',full(rowA,[s],[['s'+num,changeB]]));await screen(b,'B-still-open');
 await save(b);await pair(b,'save-B',full(rowB,[s,rowA]));await screen(a,'A-after-B');
 await undo(a);await pair(a,'undo-B',full(rowA,[s]));await screen(b,'B-after-undo-B');
 await undo(b);await pair(b,'undo-A',orig);await screen(a,'A-after-undo-A')
 }
}
function stale(mode){
 return async ({context,page,edit,fill,close,save,drop,undo,pair,screen,field,check,get,log})=>{
 const ctx=await context(),a=await page(ctx);
 await edit(a);await fill(a,'Workbench','North draft');
 await close(a);await pair(a,'old',full(s,[],[['s1',{station:'North draft'}]]));
 const b=await page(ctx);await edit(a);await edit(b);
 await fill(b,'Starts','09:44');await screen(b,'B-inherited');
 check('inherited',await field(b,'Workbench').inputValue(),'North draft');
 if(mode==='discard')await drop(a);else{await fill(a,'Workbench','Workbench 1');await close(a)}
 await pair(a,'A-revoked',full(s,[],[['s1',{start:'09:44'}]]));await screen(b,'B-old-screen');
 await save(b);const after=sessions([1,{start:'09:44'}]);
 await pair(b,'B-saved',full(after,[s]));await screen(a,'A-after-B');
 await undo(a);await pair(a,'undo-B',orig);await screen(b,'other-after-undo');
 }
}
function immediate(op){
 return async ({context,page,edit,fill,save,undo,pair,screen,log})=>{
 const c=await context(),a=await page(c),b=await page(c);
 await edit(a,3);await fill(a,'Workbench','Gate Ω '+op);await fill(a,'Session notes','指示，"測試"\n第二行');
 await save(a);if(op==='reload')await a.reload();else await a.close();
 await undo(b);await pair(b,'undo-now',orig);if(op==='reload')await screen(a,'after-undo');
 const q=await page(c);await pair(q,'new-tab',orig);
 }
}
test('05-dual',{reload:immediate('reload'),close:immediate('close'),same:dual('same'),different:dual('different'),discard:stale('discard'),restore:stale('restore'),collision:dual('collision')})
