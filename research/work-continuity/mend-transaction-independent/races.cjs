const {sample,eq,data,change,row,values,previous,session,note,submit,pair,batch}=require('./lib.cjs');
const cases=[];
function race(method,i,same){
 const name=(same?'same':'different')+'-'+method+'-'+String(i).padStart(2,'0');
 cases.push([name,async(t,A,B,C)=>{
 const baseline=await t.save(C,'baseline'),id=same?'s1':'s6',start='09:'+String(10+i).padStart(2,'0'),text='Handover '+name;
 t.same('initial workspace',baseline,sample);
 await Promise.all([session(A),note(B,id)]);
 await Promise.all([A.fill('#start',start),B.fill('#note-text',text)]);
 const firstS=change(baseline,'s1',{start}),firstN=change(baseline,id,{notes:text});
 const SN=change(firstS,id,{notes:text}),NS=change(firstN,'s1',{start});
 await pair(t,A,'S',B,'N',method);
 const live=await t.save(C,'live');
 const order=eq(data(live),data(SN))?'SN':eq(data(live),data(NS))?'NS':'unexpected';t.order=order;
 t.check('C sees both changes, 2 full snapshots, no saved drafts',order!=='unexpected',{live:values(live),previous:values(previous(live))});
 t.same('C live handover text',(await C.locator('[data-note-edit='+id+']').innerText()).trim(),text);
 t.check('C live time',(await C.locator('[data-id=s1] .start').innerText()).includes(start.slice(1)));
 if(i===1||order==='unexpected')await t.shot(C,'live',true);
 await Promise.all([A,B,C].map(p=>p.reload()));
 const pages=await t.pages([A,B,C],'reloaded');pages.forEach((d,j)=>t.data('reloaded '+'ABC'[j],d,live));
 const expected=order==='SN'?firstS:order==='NS'?firstN:previous(live);
 await submit(A,'U');const undo1=await t.save(B,'undo1-read-B');t.data('A Undo only the last change',undo1,expected);
 await submit(B,'U');const undo2=await t.save(C,'undo2-read-C');t.data('B Undo returns exact baseline',undo2,baseline);
 }])
}
for(const [method,n] of [['mouse',8],['enter',12]])for(let i=1;i<=n;i++)race(method,i,true);
for(const method of ['mouse','enter'])for(let i=1;i<=2;i++)race(method,i,false);
if(process.env.MEND_LIMIT)cases.splice(+process.env.MEND_LIMIT);
batch(cases,'races');
