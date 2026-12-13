const {Work,serve,names}=require('./confirm.cjs');
serve(async fresh=>{
for(const a of names){
 let p=await fresh(a),u=new Work(p,a,0,'reimport/'+a);
 try{
 await u.openImport();await u.file('02-entered');await u.undo('03-undo');await u.file('03-undone');await u.menuTo(/^匯入活動/);await u.openImport();await u.shot('reimport');
 console.log(a,(await u.snapshot()).split('\n').filter(t=>/dialog|匯入|確認|取代|覆蓋|確定|繼續|^.*復原.*C112/.test(t)))
 }catch(e){await u.error(e)}finally{await p.context().close()}
}
})
