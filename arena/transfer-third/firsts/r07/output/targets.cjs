const run=require('./runner.cjs')
const fs=require('node:fs')
const label=process.argv[2]
run(async({create,base})=>{
 const p=await create(320,480)
 await p.goto(base+'site/')
 await p.setInputFiles('#file','input/samples/evening-shift.json')
 await p.waitForFunction(()=>document.getElementById('number').textContent==='交誼廳')
 const traces=[]
 const measure=async name=>{
   const data=await p.evaluate(()=>{
     const t={y:scrollY,w:innerWidth,h:innerHeight}
     for(const id of ['room','status','note','save','next','floor']) {
       const r=document.getElementById(id).getBoundingClientRect()
       t[id]=[Math.round(r.top),Math.round(r.bottom)]
     }
     return t
   })
   console.log(name,JSON.stringify(data));traces.push({name,...data})
 }
 await p.selectOption('#filter','待檢')
 await measure('initial')
 await p.tap('input[value="待修"]')
 await p.tap('#note')
 await p.setViewportSize({width:320,height:255})
 await p.keyboard.insertText('✓')
 await p.waitForTimeout(180)
 await measure('editing (resized to 255)')
 await p.screenshot({path:'output/'+label+'-editing.png'})
 await p.setViewportSize({width:320,height:480})
 await p.tap('#save')
 await measure('saved')
 await p.screenshot({path:'output/'+label+'-outside.png'})
 await p.tap('#next')
 await measure('next')
 await p.tap('#undo')
 await measure('undo')
 await p.selectOption('#filter','all')
 await p.selectOption('#floor','all')
 await p.tap('#next')
 await measure('next floor')
 await p.tap('#prev')
 await measure('previous floor')
 await p.tap('input[value="待修"]')
 await p.tap('#save')
 await measure('saved 3F lounge')
 await p.tap('#next')
 await measure('next 2F 201')
 await p.setViewportSize({width:390,height:844})
 await measure('tall')
 await p.setViewportSize({width:390,height:390})
 await p.tap('#note')
 await p.waitForTimeout(200)
 await p.screenshot({path:'output/'+label+'-landscape.png'})
 await measure('390 high keyboard frame')
 fs.writeFileSync('output/'+label+'-targets.json',JSON.stringify(traces,null,2))
})
