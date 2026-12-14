const {run}=require('./kit.cjs')
run(async newPage=>{
 for(const width of [1440,390,320]){
  const p=await newPage(width)
  const save=label=>p.screenshot({path:'output/'+process.argv[2]+'-'+label+'-'+width+'.png',fullPage:true})
  await save('home')
  const a=p.locator('article[data-id="R03"] button.name')
  await a[width===1440?'click':'tap']()
  await save('R03')
  if(width!==1440) {
   await p.tap('#expand')
   await p.screenshot({path:'output/'+process.argv[2]+'-editing-'+width+'.png'})
  }
  await p.context().close()
 }
})
