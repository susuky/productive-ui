const {entries,sizes,open,run,close,fs,file}=require('./common.cjs')
const {Workflow}=require('./workflow.cjs')
const folder=process.env.STAGE||'desktop'
fs.mkdirSync(file(folder),{recursive:true})
run(async browser=>{
 for (const {alias} of entries){
  if(process.env.ONLY&&!process.env.ONLY.includes(alias))continue
  const p=await open(browser,alias,sizes[0])
  const u=new Workflow(p,alias,sizes[0],folder)
  try{await u.desktop();console.log(alias,'desktop done')}
  catch(e){await u.fail(e)}
  finally{await close(p)}
 }
})
