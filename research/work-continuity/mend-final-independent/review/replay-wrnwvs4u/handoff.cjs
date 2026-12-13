const {test,orig,titles,sessions,full}=require('./controls.cjs');
const s=orig.sessions;
async function upgrade({context,page,baseline,candidate,edit,note,fill,close,save,drop,undo,pair,screen,field,check,get,details,button,log,act,upload}){
 const ctx=await context(),a=await page(ctx,baseline);
 await pair(a,'old-initial',orig);
 await edit(a,3);await fill(a,'Workbench','南門維修, B');await fill(a,'Ends','12:26');await fill(a,'Session notes','已交接, "原版"\n實際操作');await save(a);
 const rowA=sessions([3,{station:'南門維修, B',end:'12:26',notes:'已交接, "原版"\n實際操作'}]);
 await pair(a,'old-commit',full(rowA,[s]));
 await edit(a,1);await fill(a,'Starts','09:37');await fill(a,'Workbench','Workbench 待辦');await fill(a,'Session notes','準備新螺絲');await close(a);
 await note(a,2);await fill(a,'Handover notes','「舊原稿」\n請帶小布');await close(a,true);
 const da=[['s1',{start:'09:37',station:'Workbench 待辦',notes:'準備新螺絲'}]],db=[['s2','「舊原稿」\n請帶小布']];
 const old=await pair(a,'old-both',full(rowA,[s],da,db));log('origin-old',a.url());await a.close();
 const p=await page(ctx,candidate);log('origin-new',p.url());const upgraded=await pair(p,'new-migrated',old);
 await edit(p,1);await details(p);await screen(p,'new-edit');check('old.start',await field(p,'Starts').inputValue(),'09:37');check('old.station',await field(p,'Workbench').inputValue(),'Workbench 待辦');check('old.notes',await field(p,'Session notes').inputValue(),'準備新螺絲');
 await fill(p,'Workbench','Workbench 新版本');await close(p);await note(p,2);await screen(p,'new-note');check('old.note',await field(p,'Handover notes').inputValue(),db[0][1]);await close(p,true);
 const da2=[['s1',{...da[0][1],station:'Workbench 新版本'}]],handoff=await pair(p,'new-handoff',full(rowA,[s],da2,db));
 const clean=await context(),q=await page(clean);await pair(q,'clean',orig);
 await upload(q,'new-handoff');await button(q,'Open workspace').waitFor();await screen(q,'confirm');await act(q,'Open workspace');
 await pair(q,'received',handoff);await q.reload();await pair(q,'received-reload',handoff);
 await edit(q,1);await details(q);await screen(q,'edit-received');await fill(q,'Ends','10:51');await save(q);
 const rowB=structuredClone(rowA);Object.assign(rowB[0],da2[0][1],{end:'10:51'});
 await pair(q,'received-save1',full(rowB,[s,rowA],[],db));
 await note(q,2);await screen(q,'note-received');check('received.note',await field(q,'Handover notes').inputValue(),db[0][1]);await fill(q,'Handover notes','新環境已備好布料。');await save(q,true);
 const rowC=structuredClone(rowB);rowC[1].notes='新環境已備好布料。';
 await pair(q,'received-save2',full(rowC,[s,rowA,rowB]));
 await undo(q);await pair(q,'received-undo2',full(rowB,[s,rowA]));await undo(q);await pair(q,'received-undo1',full(rowA,[s]));await undo(q);await pair(q,'received-undo-old',orig);
 await pair(p,'source-after',handoff);
}
test('07-handoff',{origin:upgrade})
