const {sleep}=require('./ui.cjs')
async function confirm(s){let dlg=s.p.getByRole('dialog').filter({hasText:/replace|import|open workspace/i});if(await dlg.isVisible()){let yes=dlg.getByRole('button',{name:/^(?:replace|import|open)/i});if(await yes.count()===1){s.events.push('Dialog '+await dlg.innerText());await s.act(yes);await sleep(700)}}}
function flow(s){
 async function create(name){await s.act(s.btn('New query'));await s.put('#query-name',name);await s.act('#confirm')}
 async function note(t){let n=s.p.getByRole('textbox',{name:'Query note'});if(!await n.isVisible())await s.act('#note-toggle');await s.put(n,t)}
 return {
 first:async(n,t,d)=>{await s.edit(t);await create(n);await note(d)},
 second:async(n,t,d)=>{await create(n);await s.edit(t);await note(d)},
 switch:async n=>{if(s.mobile)await s.act('#switch-query');await s.act(s.p.getByRole('dialog',{name:/Queries/}).getByRole('button',{name:new RegExp('^'+n)}))},
 export:async()=>{await s.act('#workspace');await s.act(s.btn(/Export workspace/))},
 import:async fn=>{await s.act('#workspace');await s.upload(fn,()=>s.act(s.btn(/Open workspace/)));await confirm(s)},
 }
}
module.exports={flow}
