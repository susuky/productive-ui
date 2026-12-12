const {sample,eq,data,change,row,values,previous,session,note,submit,pair,batch,details,act,editNote,openFile,file,sel,idle}=require('./lib.cjs');
const cases=[];
for(const method of ['mouse','enter'])for(const mode of ['session-same','session-other','note-other']){
 const name='extra-committed-'+mode+'-'+method;
 cases.push([name,async(t,A,B,C)=>{
 const id=mode==='session-same'?'s1':'s4',type=mode==='note-other'?'N':'S',open=type==='N'?note:session;
 await Promise.all([open(A,'s1'),open(B,id)]);
 const patch=type==='N'?{notes:'交接甲'}:{start:'09:14'},other=type==='N'?{notes:'交接乙'}:{station:'New workbench'};
 if(type==='S')await details(B);
 await Promise.all([A.fill(type==='S'?'#start':'#note-text',Object.values(patch)[0]),B.fill(type==='S'?'#station':'#note-text',Object.values(other)[0])]);
 await pair(t,A,type,B,type,method);
 const one=change(sample,'s1',patch),two=change(sample,id,other);
 const options=[change(one,id,other),change(two,'s1',patch)];
 const live=await t.save(C,'live');const expected=options.find(x=>eq(data(x),data(live)));
 t.check('both explicit saves and two history snapshots',!!expected,{actual:values(live)});
 await Promise.all([A.reload(),B.reload(),C.reload()]);const r=await t.pages([A,B,C],'reopen');r.forEach((x,i)=>t.data('reloaded '+'ABC'[i],x,live));
 await submit(B,'U');t.data('Undo 1',await t.save(C,'undo1'),previous(expected||live));
 await submit(A,'U');t.data('Undo 2',await t.save(C,'undo2'),sample);
 }])
}
for(const end of ['close','save']){
 const name='extra-shared-session-draft-'+end;
 cases.push([name,async(t,A,B,C)=>{
 await Promise.all([session(A),session(B)]);await details(B);await A.fill('#start','09:14');await A.keyboard.press('Tab');await A.keyboard.press('Tab');
 const initial=await t.save(C,'A-typed');t.same('A unfinished time present',initial.sessionDrafts,[['s1',{start:'09:14'}]]);
 await B.fill('#station','Bench B');await B.keyboard.press('Tab');
 const after=await t.save(C,'B-typed');t.afterTyping=after.sessionDrafts;
 await Promise.all([t.shot(A,'pending-time'),t.shot(B,'pending-bench')]);
 await act(A,'#close-editor');await idle(A,'S');
 if(end==='save')await submit(B,'S');else{await act(B,'#close-editor');await idle(B,'S')}
 await C.reload();const result=await t.save(C,'after-reload');
 t.same('independent unsaved time survives second session editor',result.sessionDrafts,[['s1',end==='save'?{start:'09:14'}:{start:'09:14',station:'Bench B'}]]);
 t.same('B bench state',row(result,'s1').station,end==='save'?'Bench B':'Workbench 1');
 await session(C);await details(C);await t.shot(C,'reopened-session');t.same('recover unfinished A time',await C.inputValue('#start'),'09:14');
 }])
}
cases.push(['extra-other-draft',async(t,A,B,C)=>{
 await Promise.all([session(A,'s1'),session(B,'s4')]);
 await Promise.all([A.fill('#start','09:14'),B.fill('#end','13:40')]);
 await Promise.all([act(A,'#close-editor'),act(B,'#close-editor')]);await Promise.all([idle(A,'S'),idle(B,'S')]);
 const d=await t.save(C,'two-drafts');t.same('two sessions independent draft records',Object.fromEntries(d.sessionDrafts),{s1:{start:'09:14'},s4:{end:'13:40'}});
 await Promise.all([note(A,'s1'),note(B,'s4')]);await Promise.all([A.fill('#note-text','Toast handover'),B.fill('#note-text','Chair handover')]);
 await Promise.all([act(A,'#close-note'),act(B,'#close-note')]);await Promise.all([idle(A,'N'),idle(B,'N')]);
 await C.reload();const all=await t.save(C,'four-drafts');t.same('independent times still present',Object.fromEntries(all.sessionDrafts),Object.fromEntries(d.sessionDrafts));
 t.same('both handovers',Object.fromEntries(all.noteDrafts),{s1:'Toast handover',s4:'Chair handover'});
 await session(A,'s1');await submit(A,'S');const r=await t.save(C,'one-committed');t.same('session s4 remains',r.sessionDrafts,[['s4',{end:'13:40'}]]);t.same('both handovers after session save',r.noteDrafts,all.noteDrafts)
}]);
batch(cases,'extensions')
