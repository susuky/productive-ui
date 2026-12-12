const {sample,eq,data,change,row,values,previous,session,note,submit,pair,batch,details,act,editNote,openFile,file,sel}=require('./lib.cjs');
const cases=[];
async function capture(t,p,label,full=false){
 const layout=await p.evaluate(()=>{const d=document.querySelector('dialog[open]');return {w:innerWidth,sw:document.documentElement.scrollWidth,dialog:d?[d.clientWidth,d.scrollWidth]:null,buttons:[...(d||document).querySelectorAll('button,summary,select')].map(e=>[e.getAttribute('aria-label')||e.textContent.trim().slice(0,24),...['x','y','width','height'].map(k=>Math.round(e.getBoundingClientRect()[k]))]).filter(a=>a[3]>0&&a[4]>0)}});
 t.layout??={};t.layout[label]=layout;
 t.check(label+' no horizontal overflow',layout.sw<=layout.w&&(!layout.dialog||layout.dialog[1]<=layout.dialog[0]+1),layout);await t.shot(p,label,full)
}
for(const [width,height] of [[1366,900],[390,844],[320,640]]){
 const name='transfer-'+width;
 cases.push([name,async(t,A,B,C)=>{
 await capture(t,A,'schedule');if(width<500)await t.shot(A,'schedule-full',true);
 await session(A,'s1');await A.fill('#start','09:18');await capture(t,A,'time');await submit(A,'S');
 await editNote(B,'s5','已提交，請交給接班同事。');const saved=change(change(sample,'s1',{start:'09:18'}),'s5',{notes:'已提交，請交給接班同事。'});
 t.data('two actual changes',await t.save(C,'saved'),saved);
 await session(A,'s3');await A.fill('#end','12:28');await details(A);await A.fill('#notes','Session 三');await capture(t,A,'session-detail');await act(A,'#close-editor');
 await note(B,'s6');await B.fill('#note-text','Handover 六');await capture(t,B,'note');await act(B,'#close-note');
 await A.selectOption('#filter','p1');
 if(width<500&&await A.locator('[data-notes=s1]').getAttribute('aria-expanded')==='false')await act(A,'[data-notes=s1]');
 await act(C,'#conflict-filter');await capture(t,A,'filtered');
 const [a,b,c]=await t.pages([A,B,C],'export');
 const expected={...saved,sessionDrafts:[['s3',{end:'12:28',notes:'Session 三'}]],noteDrafts:[['s6','Handover 六']]};
 for(const [i,d] of [a,b,c].entries())t.data('shared data '+'ABC'[i],d,expected);
 t.same('volunteer A',a.view.volunteer,'p1');t.same('B no filter',b.view.volunteer,'all');t.same('overlaps C',c.view.overlapsOnly,true);
 if(width<500){t.check('A s1 expanded',a.view.openNotes.includes('s1'),a.view);t.check('B s6 expanded',b.view.openNotes.includes('s6'),b.view)}
 const ctx=await t.ctx();const D=await t.page(ctx);await openFile(D,file(name+'/export-A.json'));await capture(t,D,'import-preview');await submit(D,'F');
 t.same('fresh context transfer all fields',await t.save(D,'imported'),a);
 await D.reload();t.same('reload transferred view drafts history',await t.save(D,'imported-reload'),a);await capture(t,D,'imported');
 await act(D,'#save-status button');await D.locator('dialog[open]').waitFor();await capture(t,D,'resume');
 let resumed=await D.isVisible('#note-editor')?'N':'S';t.resumed=resumed;
 if(resumed==='N'){t.same('hidden note draft resumed',await D.inputValue('#note-text'),'Handover 六');await submit(D,'N')}
 else {await details(D);t.same('hidden session resumed',await D.inputValue('#notes'),'Session 三');t.same('hidden time resumed',await D.inputValue('#end'),'12:28');await submit(D,'S')}
 const one=await t.save(D,'resumed-saved');
 const result=resumed==='N'?change(a,'s6',{notes:'Handover 六'}):change(a,'s3',{end:'12:28',notes:'Session 三'});result[resumed==='N'?'noteDrafts':'sessionDrafts']=[];
 t.data('one draft remains after save',one,result);await D.reload();await submit(D,'U');t.data('undo saved edit, preserve prior history and other draft',await t.save(D,'undone'),previous(result));t.same('separate original browser state',await t.save(A,'original'),a);
 },{width,height}])
}
cases.push(['six-sessions',async(t,A,B,C)=>{
 let expected=sample;
 const starts=['09:27','10:02','11:01','12:34','13:32','14:50'],crew=[['p2'],['p3'],['p4'],['p1'],['p1'],['p2','p3']];
 for(let i=0;i<6;++i){
 const id='s'+(i+1);await session(A,id);await A.fill('#start',starts[i]);
 const prev=row(expected,id).volunteers;
 for(const v of [...crew[i].filter(x=>!prev.includes(x)),...prev.filter(x=>!crew[i].includes(x))])await act(A,'#volunteer-options input[value='+v+']');
 await submit(A,'S');expected=change(expected,id,{start:starts[i],volunteers:crew[i]});
 t.data('session '+id,await t.save(C,id+'-session'),expected);
 const notes='交接 '+id+' — '+starts[i];await editNote(B,id,notes);expected=change(expected,id,{notes});t.data('note '+id,await t.save(C,id+'-note'),expected)
 }
 await t.shot(C,'six-edited',true);await C.reload();t.data('reload 12 commits',await t.save(C,'reload'),expected);
 for(let i=0;i<12;++i){await submit(i%2?A:B,'U');expected=previous(expected);t.data('Undo '+(i+1),await t.save(C,'undo-'+(i+1)),expected)}
}]);
batch(cases,'workflow');
