const {launch}=require('./observe.cjs');
launch(async({fresh,snap})=>{
 for(const item of ['apps/scope','apps/recall','apps/fieldwork','work','install']){
  for(const width of [1440,390,320]){
   const p=await fresh(item,width);await snap(p,item.split('/').pop()+'-'+width);await p.context().close()
  }
 }
});
