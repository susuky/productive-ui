const {exercise}=require('./base.cjs'),fs=require('fs'),assert=require('node:assert/strict')
const {AxeBuilder}=require('@axe-core/playwright')
exercise(async(b,url)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 const context=await b.newContext({viewport:{width:320,height:568},hasTouch:true})
 const p=await context.newPage()
 p.setDefaultTimeout(2500)
 await p.goto(url)
 const issues=[]
 for(const name of ['projects','rename','import','export','save','formula','compare','add']){
  await p.click('#'+name)
  const r=await p.evaluate(auditInterface)
  const axe=(await new AxeBuilder({page:p}).analyze()).violations.map(v=>[v.id,v.nodes.map(n=>n.target),v.nodes[0].failureSummary])
  if(r.findings.length||axe.length)issues.push({name,findings:r.findings,axe})
  await p.keyboard.press('Escape')
 }
 console.log('320 dialogs audit',JSON.stringify(issues))
 const report=await p.evaluate(()=>{
  let tests=0
  for(let n=0;n<64;n++){
   const a={id:'m',name:'m',dimensions:Array.from({length:6},(_,i)=>{
    const u=i%2?'µm':'mm',m=i%2?1:1000
    return {id:String(i),name:'x',direction:n>>i&1?1:-1,nominal:(100+i)/m,lower:((i%3)-1)*3/m,upper:(i*2+1)/m,unit:u}
   })}
   const g=calculate(a),possible=[]
   for(let pattern=0;pattern<64;pattern++){
    possible.push(a.dimensions.reduce((sum,d,i)=>sum+d.direction*Math.round((d.nominal+(pattern>>i&1?d.lower:d.upper))*(d.unit==='mm'?1000:1)),0));tests++
   }
   if(Math.min(...possible)!==g.min||Math.max(...possible)!==g.max||g.span!==g.items.reduce((s,d)=>s+d.span,0))throw Error('mismatch')
  }
  return tests
 })
 console.log('PASS endpoints for',report,'limit combinations')
 await p.fill('.row[data-index="0"] input[name="nominal"]','33.5')
 await p.reload()
 const visible=await p.inputValue('.row[data-index="0"] input[name="nominal"]')
 const durable=await p.evaluate(()=>JSON.parse(localStorage.getItem('gapline.projects.v1'))?.items[0]?.work?.dimensions?.[0]?.nominal)
 console.log('Reload while focused',visible,durable)
 assert.equal(visible,'33.5');assert.equal(durable,33.5)
 await p.click('#export')
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('#json')])
 await d.saveAs('output/focused-reload.json')
 assert.equal(JSON.parse(fs.readFileSync('output/focused-reload.json')).dimensions[0].nominal,33.5)
 await p.click('#undo')
 assert.equal(await p.inputValue('.row[data-index="0"] input[name="nominal"]'),'32.5')
 console.log('PASS matching focused edit after reload in storage, download and undo')
 await context.close()
})
