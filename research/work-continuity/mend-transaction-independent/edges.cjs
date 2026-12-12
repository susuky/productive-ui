const {sample,eq,data,change,row,values,previous,session,note,submit,pair,batch,details,act,editNote,openFile,file,sel}=require('./lib.cjs');
const cases=[];
for(const match of [true,false])for(const choice of ['S','N']){
 const name='draft-'+(match?'equal':'different')+'-discard-'+choice;
 cases.push([name,async(t,A,B,C)=>{
 const x='Session 文本',y=match?x:'Handover 交接';
 await Promise.all([session(A),note(B)]);await details(A);
 await A.fill('#notes',x);await B.fill('#note-text',y);
 await A.keyboard.press('Escape');await act(B,'#close-note');
 const expected={...sample,sessionDrafts:[['s1',{notes:x}]],noteDrafts:[['s1',y]]};
 t.data('closed drafts',await t.save(C,'closed'),expected);
 await Promise.all([A.reload(),B.reload()]);await Promise.all([session(A),note(B)]);await details(A);
 t.same('session reopened',await A.inputValue('#notes'),x);t.same('handover reopened',await B.inputValue('#note-text'),y);
 if(choice==='S'){await act(A,'#cancel-edit');await act(B,'#close-note');expected.sessionDrafts=[]}
 else {await act(B,'#cancel-note');await act(A,'#close-editor');expected.noteDrafts=[]}
 const saved=await t.save(C,'discard');t.data('discard one',saved,expected);await C.reload();
 if(choice==='S'){await note(C);t.same('resume remaining note',await C.inputValue('#note-text'),y)}
 else {await session(C);await details(C);t.same('resume remaining session',await C.inputValue('#notes'),x)}
 }])
}
for(const match of [true,false])for(const choice of ['S','N']){
 const name='draft-'+(match?'equal':'different')+'-save-'+choice;
 cases.push([name,async(t,A,B,C)=>{
 const x='Session 文本',y=match?x:'Handover 交接';
 await Promise.all([session(A),note(B)]);await details(A);await A.fill('#notes',x);await B.fill('#note-text',y);
 await submit(choice==='S'?A:B,choice);
 const expected=change(sample,'s1',{notes:choice==='S'?x:y});
 if(!match){if(choice==='S')expected.noteDrafts=[['s1',y]];else expected.sessionDrafts=[['s1',{notes:x}]]}
 const saved=await t.save(C,'saved');t.data('commit one, remove matching only',saved,expected);
 if(choice==='S'){t.same('open note stays',await B.inputValue('#note-text'),y);await act(B,'#close-note')}
 else {t.same('open session stays',await A.inputValue('#notes'),x);await act(A,'#close-editor')}
 await C.reload();t.data('closed and reloaded',await t.save(C,'reload'),expected);
 }])
}
for(const mode of ['unchanged','time','pristine','mirror']){
 const name='hold-final-'+mode;
 cases.push([name,async(t,A,B,C)=>{
 const mirror=mode==='mirror';
 if(mirror){await note(A);await session(B);await details(B);await A.fill('#note-text','HOLD');await B.fill('#notes','HOLD');await submit(B,'S')}
 else {await session(A);await details(A);await note(B);if(mode!=='pristine')await A.fill('#notes','HOLD');if(mode==='time')await A.fill('#start','09:23');await B.fill('#note-text','HOLD');await submit(B,'N')}
 const field=mirror?'#note-text':'#notes';
 const hold=change(sample,'s1',{notes:'HOLD'}),final=change(hold,'s1',{notes:'FINAL'});
 const draft=mode==='time'?[['s1',{start:'09:23'}]]:[];
 t.data('B HOLD',await t.save(C,'hold'),{...hold,sessionDrafts:draft});t.same('A HOLD',await A.inputValue(field),'HOLD');
 if(mirror){await session(B);await details(B);await B.fill('#notes','FINAL');await submit(B,'S')}
 else await editNote(B,'s1','FINAL');
 t.data('B FINAL',await t.save(C,'final'),{...final,sessionDrafts:draft});t.same('A FINAL',await A.inputValue(field),'FINAL');
 await t.shot(A,'synced');await submit(A,mirror?'N':'S');
 const expected=mode==='time'?change(final,'s1',{start:'09:23'}):final;
 t.data('A Save keeps FINAL, accurate history',await t.save(C,'A-saved'),expected);
 await submit(C,'U');t.data('Undo returns actual previous state',await t.save(B,'undo'),previous(expected));
 }])
}
for(const action of ['reload','close','close-all'])for(const method of ['mouse','enter'])for(const type of action==='close-all'?['SN']:['S','N']){
 const name='immediate-'+action+'-'+method+'-'+type;
 cases.push([name,async(t,A,B,C)=>{
 const base=await t.save(C,'before');const id='s1',s={start:'09:16'},n={notes:'immediate '+name};
 if(type.includes('S')){await session(A);await A.fill('#start',s.start)}
 if(type.includes('N')){await note(B);await B.fill('#note-text',n.notes)}
 const page=type==='S'?A:B;
 let target=C;
 if(action==='close-all'){
 await pair(t,A,'S',B,'N',method,true);await Promise.all([A.close(),B.close(),C.close()]);target=await t.page()
 }else{
 if(method==='mouse')await page.locator(sel[type]).click();
 else {await page.locator(sel[type]).focus();await page.keyboard.press('Enter')}
 if(action==='reload'){await page.reload();target=page}
 else{await page.close();target=await t.page()}
 }
 const result=await t.save(target,'reopen');
 const expected1=change(base,id,s),expected2=change(base,id,n);
 const candidates=type==='SN'?[change(expected1,id,n),change(expected2,id,s)]:[type==='S'?expected1:expected2];
 const expected=candidates.find(x=>eq(data(x),data(result)));
 t.check('saved after immediate navigation',!!expected,{actual:values(result),possible:candidates.map(values)});
 if(!expected)await t.shot(target,'reopen',true);
 await submit(target,'U');const undone=await t.save(target,'undo-1');
 if(expected)t.data('Undo returns actual previous',undone,previous(expected));
 if(type==='SN'&&expected){await submit(target,'U');t.data('Undo twice',await t.save(target,'undo-2'),base)}
 }])
}
batch(cases,'edges');
