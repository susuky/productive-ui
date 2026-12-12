const {withUI,save,dst,sample,read}=require('./fixture.cjs')
const name=process.argv[2]||'pdf'
withUI(name,async({start,attempt,check})=>{
 await attempt('keyboard-discovery',async()=>{
  const {p,role,at,key,shot,wait,ctx}=await start('g')
  await role('application','Cut and move grid').focus()
  await key('ArrowRight')
  await shot(name+'-cursor')
  await key('Enter')
  const d=await shot(name+'-firstpoint')
  console.log(d.text.slice(0,300))
  await key('Escape')
  await at('Hint');const hint=await shot(name+'-hint')
  console.log(hint.text.slice(0,450))
  await ctx.close()
 })
 for(const shape of ['Parallelogram','Triangle','Trapezoid'])for(const type of ['question','worked solution']){
  const code=shape[0].toLowerCase()+(shape==='Trapezoid'?'z':'')+'-'+type.split(' ').pop()
  await attempt(code,async()=>{
   const {p,role,at,ctx}=await start('g')
   const link=role('link',shape+' '+type+' PDF')
   const href=await link.getAttribute('href')
   const url=new URL(href,p.url()).href
   console.log(await link.evaluate(e=>[e.href,e.download,e.target]))
   const download=p.waitForEvent('download',{timeout:2400}).catch(()=>null)
   const resp=ctx.waitForEvent('response',{predicate:r=>r.url()===url,timeout:4000}).catch(()=>null)
   await at(link)
   const d=await download
   const response=await resp
   const file=name+'-'+code+'.pdf'
   if(d)await d.saveAs(dst(file))
   else if(response)require('node:fs').writeFileSync(dst(file),await response.body())
   else throw Error('No PDF received')
   const info={url,filename:file,download:d?.suggestedFilename(),http:response?.status(),pages:ctx.pages().map(q=>q.url())}
   save(name+'-'+code+'.json',info)
   check('pdf '+code,read(file).startsWith('%PDF-'),'PDF response',info,[file])
   await ctx.close()
  })
 }
})
