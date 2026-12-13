const {Work,serve,names,stable}=require('./work.cjs');
serve(async fresh=>{
for(const name of names)await Promise.all([0,4].map(async s=>{
const p=await fresh(name,s),u=new Work(p,name,s,'menu/'+name+'-'+s);
try{
await u.openImport();
if(!await u.btn(/^下載活動/).isVisible()){
await u.click(/^(活動檔案|活動檔|交班|檔案)$/);await u.shot('menu');console.log(name,s,(await u.snapshot()).split('\n').filter(t=>/檔|匯入|下載|匯出|示範|取消|關閉|menu|CSV|JSON|確認/.test(t)).join('\n'));
}
}catch(e){await u.error(e)}finally{await p.context().close()}
}))
})
