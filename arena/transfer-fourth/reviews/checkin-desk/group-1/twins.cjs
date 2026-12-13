const {Work,serve,names}=require('./confirm.cjs');
serve(async fresh=>{
for(const a of names){
 const p=await fresh(a),u=new Work(p,a,0,'twins/'+a);
 try{
 await u.openImport();await u.choose('session',0,'all');await u.query('李佳怡','twins');await u.openRow('C111');await u.shot('open');console.log(a,(await u.snapshot()).split('\n').filter(t=>/C103|C111|李佳怡|台灣開放資料社群|海岸公民研究社/.test(t)));
 }catch(e){await u.error(e)}finally{await p.context().close()}
}
})
