const {chromium,entries,visit,save}=require('./common.cjs')
;(async()=>{
 const browser=await chromium.launch({headless:true})
 try{
  for(const e of entries){
   for(const size of [[1440,900],[320,480]]){
    const s=await visit(browser,e,size)
    const file='explore/'+e.alias+'-'+size[0]
    await s.snap(file)
    const tree=await s.tree()
    save(file+'.json',{logs:s.logs,tree})
    console.log(file, tree)
    await s.context.close()
   }
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

