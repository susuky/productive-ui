const {sleep}=require('./ui.cjs')
async function confirm(s){let dlg=s.p.getByRole('dialog').filter({hasText:/replace|import|open workspace/i});if(await dlg.isVisible()){let yes=dlg.getByRole('button',{name:/^(?:replace|import|open)/i});if(await yes.count()===1){s.events.push('Dialog '+await dlg.innerText());await s.act(yes);await sleep(700)}}}
function flow(s){
 async function create(name,note){await s.act('#save-query');await s.put('#query-name',name);await s.put('#edit-note',note);await s.act('#submit-query')}
 return {
 first:async(n,t,d)=>{await s.edit(t);await create(n,d)},
 second:async(n,t,d)=>{await create(n,d);await s.edit(t)},
 switch:async n=>{if(s.mobile)await s.act('#switcher');await s.act(s.p.getByRole('complementary',{name:/Queries/}).getByRole('button',{name:new RegExp('^'+n)}))},
 export:async()=>{await s.act('#workspace');await s.act('#export-workspace')},
 import:async fn=>{await s.act('#workspace');await s.upload(fn,()=>s.act('#open-workspace'));await confirm(s)},
 }
}
module.exports={flow}
