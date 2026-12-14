const {main,path,fs}=require('./lib.cjs')
main(process.argv[2]||'print',async t=>{
 const {q,open,menu,download,upload,inspect,act,hit,dir,alias,width,rec}=t
 const inputDir=path.join(__dirname,process.env.INPUT||'core',alias+'-'+width)
 rec.print=[]
 for(const key of ['Front','Back']){
  const file=path.join(inputDir,'L09-'+key+'.json')
  const loadFile=async(label)=>{
   await open();await upload(file)
   const state=await inspect(key+'-'+label,true)
   if(state.page!==key){rec.print.push({key,issue:'unexpected initial page',actual:state.page});await t.page(key);await inspect(key+'-'+label+'-reselected',true)}
  }
  await loadFile('svg')
  await download('#download',key+'.svg')
  await loadFile('print-first')
  await menu('#print')
  const before=await q('#output svg').count()
  const clock=Date.now()
  const observation=t.p.evaluate(()=>new Promise(resolve=>{
   const timer=setTimeout(()=>resolve({timedOut:true}),4200)
   window.addEventListener('beforeprint',()=>{
    clearTimeout(timer)
    const output=document.querySelector('#output')
    resolve({type:'beforeprint',svg:output?.querySelector('svg')?.outerHTML,text:output?.textContent,selected:document.querySelector('#list [aria-pressed=true]')?.innerText})
   },{once:true})
  }))
  await hit('#print')
  const {svg,...data}=await observation
  rec.print.push({key,before,elapsedMs:Date.now()-clock,...data})
  if(svg)fs.writeFileSync(path.join(dir,key+'-button.svg'),svg)
  await loadFile('pdf')
  const count=await q('#output svg').count()
  act(['printToPDF',key,count,'preferCSSPageSize, scale=1, margin=0'])
  await t.p.pdf({path:path.join(dir,key+'.pdf'),preferCSSPageSize:true,printBackground:true,scale:1,displayHeaderFooter:false,margin:{top:'0px',right:'0px',bottom:'0px',left:'0px'}})
 }
})
