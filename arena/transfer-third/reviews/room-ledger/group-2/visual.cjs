const {fs,path,aliases,sizes,run,open,save,snap}=require('./common.cjs')
const {tb,note,watch,load,edit,capture}=require('./actions.cjs')
const output=process.env.REPLAY?path.join(__dirname,'replays',process.env.REPLAY):__dirname
for (const d of ['visual','attempts'])fs.mkdirSync(path.join(output,d),{recursive:true})
run(async b=>{
 for(let a of aliases)for(let size of sizes){
  const name=a+'-'+size.join('x'),prefix=path.join(output,'visual',name+'-')
  if(fs.existsSync(prefix+'active.png'))continue
  const p=await open(b,a,size);watch(p)
  try{
   if(!fs.existsSync(prefix+'initial.png'))await capture(p,prefix+'initial')
   await load(p)
   if(!fs.existsSync(prefix+'import.png'))await capture(p,prefix+'import')
   if(await tb(p).inputValue()!=='茶水櫃少一個杯子\n請晚班補上')throw Error('import not complete')
   await edit(p,'待修',note)
   await capture(p,prefix+'active')
   console.log(name,'saved',await tb(p).inputValue())
   save(prefix+'log.json',p.log)
  }catch(e){
   const n=path.join(output,'attempts',name+'-'+Date.now())
   await capture(p,n);save(n+'.json',{log:p.log,error:e.stack})
   console.log(name,e.message.slice(0,380),(await snap(p)).slice(-550));break
  }finally{await p.context().close()}
 }
})
