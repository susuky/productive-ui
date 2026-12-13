// Exercise the adapters in fresh copies prepared by the public replay entry point, with native downloads.
const fs=require('node:fs'),path=require('node:path'),{isDeepStrictEqual}=require('node:util')
const views=path.resolve(process.argv[2]),out=path.resolve(process.argv[3])
fs.mkdirSync(out)
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
async function sample(p,label,origin,activate){
 const filename=path.join(out,label+'.json')
 await p.screenshot({path:path.join(out,label+'.png')})
 const [d]=await Promise.all([p.waitForEvent('download'),activate()])
 await d.saveAs(filename)
 const check=isDeepStrictEqual(read(filename),read(origin))
 console.log(label,JSON.stringify({input:path.relative(views,origin),suggested:d.suggestedFilename(),download:path.basename(filename),exact:check}))
 if(!check)process.exitCode=1
}
async function room(){
 const dir=path.join(views,'room-ledger/review/group-1')
 process.chdir(out)
 const {boot,open,order,sizes,fixture}=require(path.join(dir,'ui.cjs'))
 const {receive,push}=require(path.join(dir,'act.cjs'))
 await boot(async browser=>{
  const p=await open(browser,order[0],sizes[0]);p.logdir=out
  try{await receive(p);await sample(p,'room-'+order[0],fixture,()=>push(p,'匯出'))}finally{await p.context().close()}
 })
}
async function first(){
 const dir=path.join(views,'json-notes/review/group-1')
 process.chdir(dir)
 process.env.IDS='V25';process.env.SIZES='0'
 const {run,input,prepare}=require(path.join(dir,'ops.cjs'))
 await run(async o=>{
  const u=prepare(o)
  await u.load()
  const download=await u.fileBtn('下載 JSON')
  await sample(o.p,'json-'+o.id,input,()=>o.doIt(download))
 })
}
async function second(){
 const dir=path.join(views,'json-notes/review/group-2')
 process.chdir(dir)
 process.env.RESULTS=path.join(out,'group-2')
 const {run,open,entries,dims,input}=require(path.join(dir,'common.cjs'))
 const {upload,press}=require(path.join(dir,'ui.cjs'))
 await run(async b=>{
   const o=await open(b,entries[0].alias,dims[0])
   try{await upload(o);await sample(o.p,'json-'+o.alias,input,()=>press(o,'下載 JSON'))}
   finally{await o.ctx.close()}
 })
}
;(async()=>{for(const operation of [room,first,second]){
 try{await operation()}
 catch(e){console.error(operation.name,e.message);process.exitCode=1}
}})()
