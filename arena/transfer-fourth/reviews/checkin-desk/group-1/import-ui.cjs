const {UI,serve,names,stable}=require('./ui.cjs');
serve(async fresh=>{
for(const name of ['original',...names])for(const s of name==='original'?[0]:[0,4]){
const p=await fresh(name,s),u=new UI(p,name,s,'orientation/'+name+'-'+s);
try{
await u.openImport();await u.shot('imported');
const snapshot=await u.snapshot();console.log(name,s,snapshot.slice(0,700),snapshot.length>700?snapshot.slice(Math.max(700,snapshot.length-640)):'')
}catch(e){await u.error(e)}finally{await p.context().close()}
}
})
