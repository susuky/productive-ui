const {test,orig,titles,sessions,full}=require('./controls.cjs');
const s=orig.sessions;
function lifecycle(isNote) {
 return async ({context,page,edit,fill,close,save,drop,undo,pair,screen,field,check,get,details,button,log})=>{
  const c=await context(),open=p=>edit(p,2,isNote),label=isNote?'Handover notes':'Session notes';
  const val='草稿, "A"\nWait — '+label,expected=full(s,[],isNote?[]:[['s2',{notes:val}]],isNote?[['s2',val]]:[]);
  const valB='Open, "B"\n0700 領取 '+label;
  let a=await page(c);
  await open(a);await fill(a,label,val);await close(a,isNote);await a.close();
  a=await page(c);await pair(a,'reopened',expected);const b=await page(c);
  await screen(b,'other');await open(b);if(!isNote)await details(b);check('second opened value',await field(b,label).inputValue(),val);await screen(b,'visible');
  await fill(b,label,val+' from B');await drop(b);await pair(b,'discarded',orig);await screen(a,'A-discarded');
  await open(a);if(!isNote)await details(a);check('original after discard',await field(a,label).inputValue(),s[1].notes);
  await fill(a,label,val);await close(a,isNote);await open(b);if(!isNote)await details(b);check('B after new draft',await field(b,label).inputValue(),val);
  await fill(b,label,valB);await save(b,isNote);const after=full(sessions([2,{notes:valB}]),[s]);
  await pair(b,'saved',after);await screen(a,'A-saved');
  await open(a);
  if(await button(a,isNote?'Save note':'Save').isEnabled()) await save(a,isNote);
  else{log('disabled on no change',label);await close(a,isNote)}
  await pair(a,'same',after);await undo(b);await pair(b,'undo',orig);await screen(a,'A-undo')
 }
}
async function two({context,page,edit,note,fill,close,save,drop,undo,pair,screen,field,check,get,details,button,log}){
 const c=await context(),a=await page(c),b=await page(c);
 await edit(a,1);await note(b,1);await fill(a,'Workbench','Back door');await fill(b,'Handover notes','交接筆記');await close(a);await close(b,true);
 await pair(a,'both',full(s,[],[['s1',{station:'Back door'}]],[['s1','交接筆記']]));
 await edit(a,1);await details(a);await screen(a,'session');const displayed=await field(a,'Session notes').inputValue();log('session shows',displayed);
 await save(a);const rowA=sessions([1,{station:'Back door'}]);await pair(a,'station',full(rowA,[s],[],[['s1','交接筆記']]));
 await note(b,1);await screen(b,'handover');check('handover still draft',await field(b,'Handover notes').inputValue(),'交接筆記');await save(b,true);await pair(b,'note',full(sessions([1,{station:'Back door',notes:'交接筆記'}]),[s,rowA]));
 await undo(a);await pair(a,'undo-note',full(rowA,[s]));await undo(b);await pair(b,'undo-station',orig)
}
function mix(mode){return async ({context,page,edit,note,fill,close,save,drop,undo,pair,screen,field,check,get,details,button,log})=>{
 const c=await context(),a=await page(c);
 await note(a,1);await fill(a,'Handover notes','撤回前的獨立註記');await close(a,true);
 const b=await page(c);await edit(b,1);await details(b);await screen(b,'before');log('session shows',await field(b,'Session notes').inputValue());
 await note(a,1);if(mode==='drop')await drop(a);else{await fill(a,'Handover notes',s[0].notes);await close(a,true)}
 await pair(a,'withdrawn',orig);await fill(b,'Workbench','B 獨立工作站');await save(b);const rowB=sessions([1,{station:'B 獨立工作站'}]);await pair(b,'B-commit',full(rowB,[s]));
 await undo(a);await pair(a,'undo-B',orig);
}}
test('06-notes',{edit:lifecycle(false),handover:lifecycle(true),both:two,drop:mix('drop'),restore:mix('restore')})
