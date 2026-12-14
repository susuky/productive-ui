const {sleep}=require('./ui.cjs')
function flow(s){
 async function create(name,note){await s.act(s.btn('New query'));await s.put('#query-name',name);await s.put('#query-description',note);await s.act('#save-query')}
 async function files(){if(s.mobile)await s.act('#files')}
 return {
 first:async(n,t,d)=>{await s.edit(t);await create(n,d)},
 second:async(n,t,d)=>{await create(n,d);await s.edit(t)},
 switch:async n=>{if(s.mobile)await s.act('#switch-query');await s.act(s.btn(n))},
 export:async()=>{await files();await s.act(s.btn(/Export workspace/))},
 import:async fn=>{await files();await s.upload(fn,()=>s.act(s.btn(/Open workspace/)))},
 }
}
module.exports={flow}
