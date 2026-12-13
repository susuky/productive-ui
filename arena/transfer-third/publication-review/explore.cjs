require('./browse.cjs')(async({b,out,p,fs,base,save})=>{
 const tab=await b.newPage({viewport:{width:1440,height:960}})
 for(const file of ['index','transfer-third-study','task-kitchen-batch','task-room-ledger','task-json-notes']){
  await tab.goto(base+file+'.html')
  await tab.screenshot({path:p.join(out,file+'.png')})
  let d=await tab.evaluate(()=>({body:document.body.innerText,controls:[...document.querySelectorAll('input,button,select,summary,a')].map(e=>[e.tagName,e.innerText.trim().slice(0,60),e.placeholder||e.title||e.ariaLabel||"",e.getAttribute('href')||'']).slice(0,220)}))
  save(file+'.json',d)
  console.log(file,d.body.slice(0,file==='index'?680:file==='transfer-third-study'?6000:500),file==='index'||file==='task-kitchen-batch'?d.controls.slice(0,27):'')
 }
}).catch(e=>{console.error(e);process.exitCode=1})
