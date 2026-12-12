const {sample,eq,data,change,row,values,previous,session,note,submit,pair,batch,details,act,editNote,openFile,file,sel}=require('./lib.cjs');
const cases=[];
for(const mode of ['assign','undo','import'])for(const method of ['mouse','enter'])for(const reverse of [false,true]){
 const name=mode+'-'+method+'-'+(reverse?'B-first':'A-first');
 cases.push([name,async(t,A,B,C)=>{
 let baseline=sample,a,imported;
 const id=mode==='assign'?'s2':'s3',patch={notes:'同步 '+name};
 if(mode==='assign'){
 await act(A,'[data-id=s1] .overlap-link');await A.locator('#overlap-apply').waitFor();a='V'
 }else if(mode==='undo'){
 await editNote(C,'s5','先前提交');baseline=change(sample,'s5',{notes:'先前提交'});a='U'
 }else {
 const D=await t.page(await t.ctx());await editNote(D,'s6','新工作區的活動');await session(D,'s4');await D.fill('#start','12:21');await act(D,'#close-editor');await note(D,'s1');await D.fill('#note-text','接手的草稿');await act(D,'#close-note');
 imported=await t.save(D,'handover');await openFile(A,file(name+'/handover.json'));a='F';
 }
 await note(B,id);await B.fill('#note-text',patch.notes);
 if(mode==='import'&&method==='mouse'&&!reverse)await t.shot(A,'replacement-warning');
 if(reverse)await pair(t,B,'N',A,a,method);else await pair(t,A,a,B,'N',method);
 const live=await t.save(C,'live'),save=x=>change(x,id,patch);
 const other=x=>mode==='assign'?change(x,'s2',{volunteers:['p3']}):mode==='undo'?previous(x):imported;
 const candidates=[other(save(baseline)),save(other(baseline))];
 const actual=candidates.findIndex(x=>eq(data(x),data(live)));t.order=actual===0?'note first':actual===1?'note last':'unexpected';
 t.check('valid serial order for '+mode,actual!==-1,{actual:values(live),possible:candidates.map(values)});
 await Promise.all([A.reload(),B.reload(),C.reload()]);const reload=await t.pages([A,B,C],'reload');reload.forEach((d,i)=>t.data('reload '+'ABC'[i],d,live));
 if(actual===-1)await t.shot(A,'mismatch',true);
 await submit(B,'U');const undone=await t.save(C,'undo');t.data('one Undo from resulting history',undone,previous(live));
 if(mode==='assign'){await submit(C,'U');t.data('second Undo assignment and note',await t.save(A,'undo2'),baseline)}
 }])
}
batch(cases,'mixed');
