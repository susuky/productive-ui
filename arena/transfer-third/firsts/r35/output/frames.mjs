import {run,shot,state} from './session.mjs'
const tag=process.argv[2]||'first'
await run(async({make})=>{
for(const [w,h] of [[320,568],[390,844],[1366,768],[1024,720]]){
 const p=await make(w,h)
 for(const scenario of ['default','example']){
  if(scenario==='example'){
   await p.locator('#file').setInputFiles('input/samples/evening-shift.json')
   await p.getByText(/已匯入/).waitFor()
  }
  const read=await p.evaluate(()=>[document.documentElement.scrollHeight,document.documentElement.scrollWidth,...['#list','#editor','#note','#save','[aria-current=true]'].map(s=>{
    const t=document.querySelector(s); const {top,bottom,width}=t.getBoundingClientRect();return [s,top,bottom,width,t.scrollHeight,t.clientHeight].map(v=>typeof v==='number'?Math.round(v):v).join('/')
  })])
  console.log(w,scenario,read)
  await shot(p,tag+'-'+w+'-'+scenario)
 }
 await p.context().close()
}
})
