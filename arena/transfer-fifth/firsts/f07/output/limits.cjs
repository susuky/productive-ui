const run=require('./preview.cjs'),assert=require('node:assert/strict')
run(async(b,url)=>{
 const p=await b.newPage()
 await p.goto(url)
 const check=await p.evaluate(()=>{
   let checked=0
   for(let trial=0;trial<120;trial++){
    const dimensions=[],actual=[],base=[]
    for(let j=0;j<6;j++){
      const sign=(trial>>j)&1?-1:1, nominal=100+j*1000+trial, lower=(j*11+trial)%18-12
      const upper=lower+(j*trial+trial)%15
      const unit=(j+trial)%2?'mm':'µm',q=unit==='mm'?1000:1
      dimensions.push({direction:sign, nominal:nominal/q,lower:lower/q,upper:upper/q,unit})
      actual.push([(nominal+lower)*sign,(nominal+upper)*sign])
      base.push(nominal*sign)
    }
    const vals=Array.from({length:64},(_,mask)=>actual.reduce((s,p,j)=>s+p[(mask>>j)&1],0))
    const r=calc({dimensions})
    if(r.min!==Math.min(...vals)||r.max!==Math.max(...vals)||r.nominal!==base.reduce((a,b)=>a+b)||r.span!==r.spans.reduce((a,b)=>a+b))throw Error('wrong result at '+trial)
    checked++
   }
   return checked
 })
 console.log(check,'stacks × 64 enumerated combinations passed')
 await p.locator('#file').click()
 await p.locator('#new').click()
 await p.locator('#f-name').fill('Equal')
 await p.locator('#ok').click()
 await p.locator('#add').click()
 await p.locator('#f-name').fill('Part')
 await p.locator('#f-nominal').fill('0')
 await p.locator('#f-lower').fill('-1')
 await p.locator('#ok').click()
 assert.match(await p.locator('#error-lower').innerText(),/Nominal/)
 await p.locator('#f-lower').fill('0')
 await p.locator('#ok').click()
 assert.equal(await p.locator('#verdict').innerText(),'Touching')
 assert.equal(await p.locator('#stats strong').first().innerText(),'0.000 mm')
 console.log('PASS zero width, exact touch, negative length rejection')
})
