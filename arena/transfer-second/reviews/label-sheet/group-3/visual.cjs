const {fs,products,sizes,run,open,snap,save,settle}=require('./harness.cjs')
const {exact,observe}=require('./ui.cjs')
const folder=process.argv[2]||'visual', filter=process.argv.slice(3)
run(async b=>{
 for(let a of products){
  if(filter.length&&!filter.includes(a))continue
  for(let s of sizes){
   const id=folder+'/'+a+'/'+s.join('x')
   fs.mkdirSync(folder+'/'+a,{recursive:true})
   let o={a,...await open(b,a,s)}, {p,c}=o
   try{
    await snap(p,id+'-initial')
    await exact(o,id+'-pick')
    await snap(p,id+'-edited')
    const result=await observe(o)
    console.log(a,s.join('x'),JSON.stringify(result))
    save(id+'-values.json',result)
   }catch(e){console.log(a,s.join('x'),e.message.slice(0,220));save(id+'-failure.txt',String(e.stack));await snap(p,id+'-failure')}
   finally{await c.close()}
  }
 }
})

