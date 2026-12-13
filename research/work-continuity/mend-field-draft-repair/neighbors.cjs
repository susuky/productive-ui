const {sample,change,row,session,batch,details,act,submit,idle}=require('./lib.cjs');
const cases=[];
for(const [width,height] of [[1440,900],[390,844],[320,480]])for(const action of ['close','save-A','save-B','discard-A','discard-B','revert-A','revert-B','parallel','close-all']){
 cases.push([width+'-'+action,async(t,A,B,C)=>{
  await Promise.all([session(A),session(B)]);await details(B);
  if(action==='parallel')await Promise.all([A.fill('#start','09:14'),B.fill('#station','Bench B')]);
  else{await A.fill('#start','09:14');await A.keyboard.press('Tab');await B.fill('#station','Bench B');await B.keyboard.press('Tab')}
  const pending=await t.save(C,'both-pending');t.same('both unfinished fields',pending.sessionDrafts,[['s1',{start:'09:14',station:'Bench B'}]]);
  let draft={start:'09:14',station:'Bench B'},formal=sample;
  if(action==='save-A'){await submit(A,'S');formal=change(sample,'s1',{start:'09:14'});delete draft.start}
  if(action==='save-B'){await submit(B,'S');formal=change(sample,'s1',{station:'Bench B'});delete draft.station}
  if(action==='discard-A'){await act(A,'#cancel-edit');await idle(A,'S');delete draft.start}
  if(action==='discard-B'){await act(B,'#cancel-edit');await idle(B,'S');delete draft.station}
  if(action==='revert-A'){await A.fill('#start','09:30');await A.keyboard.press('Tab');delete draft.start}
  if(action==='revert-B'){await B.fill('#station','Workbench 1');await B.keyboard.press('Tab');delete draft.station}
  if(action==='close-all'){
   await Promise.all([A.close(),B.close(),C.close()]);C=await t.page();
  }else{
   for(const p of [A,B])if(await p.locator('#editor').isVisible()){await act(p,'#close-editor');await idle(p,'S')}
   await C.reload();
  }
  const saved=await t.save(C,'after-reopen');t.same('remaining shared fields',saved.sessionDrafts,[['s1',draft]]);t.same('formal data',saved.sessions,formal.sessions);t.same('history unchanged by drafts',saved.history,formal.history);
  await session(C);await details(C);t.same('resumed time',await C.inputValue('#start'),draft.start||row(formal,'s1').start);t.same('resumed station',await C.inputValue('#station'),draft.station||row(formal,'s1').station);
  if(['discard-A','save-B','close-all'].includes(action))await t.shot(C,'resumed-fields');
  await submit(C,'S');const final=await t.save(C,'committed');t.data('both accepted final values',final,change(formal,'s1',draft));t.same('completed drafts cleared',final.sessionDrafts,[]);
 },{width,height}]);
}
batch(cases,'neighbors');
