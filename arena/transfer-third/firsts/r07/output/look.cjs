const run = require('./runner.cjs')
const label = process.argv[2] || 'a'
run(async ({create,base})=>{
 const p=await create(1366,800)
 await p.goto(base+'site/')
 console.log('initial',await p.locator('#room').innerText(),await p.locator('#status input:checked').inputValue())
 const shot=async(name,width,height)=>{
   await p.setViewportSize({width,height})
   await p.screenshot({path:'output/'+label+'-'+name+'.png'})
   console.log(name,await p.evaluate(()=>({total:[document.body.scrollWidth,document.documentElement.scrollHeight],items:['room','note','save','floor','list'].map(id=>{
   const r=document.getElementById(id).getBoundingClientRect()
   return id+':'+Math.round(r.top)+'-'+Math.round(r.bottom)
   })})))
 }
 await shot('wide',1366,800)
 await shot('mid',900,700)
 await shot('standard',390,844)
 await p.setInputFiles('#file','input/samples/evening-shift.json')
 await p.waitForFunction(()=>document.querySelector('#number').textContent==='交誼廳')
 await shot('small',320,480)
 await shot('phone',390,750)
 await shot('desk',1280,768)
})
