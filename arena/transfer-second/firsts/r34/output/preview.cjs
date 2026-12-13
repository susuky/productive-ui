const fs=require('fs')
const shot=process.argv[2]||'first'
require('./run.cjs')(async visit=>{
 for(const [w,h] of [[1280,800],[390,844],[320,568],[768,650]]) {
   const p=await visit(w,h)
   await p.waitForTimeout(80)
   const stats=()=>p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,...['#paper','#list','#text','#x','#right'].map(sel=>{
      const r=document.querySelector(sel).getBoundingClientRect()
      return [sel,...[r.x,r.y,r.width,r.height].map(Math.round)]
   })])
   console.log(w,await stats())
   await p.screenshot({path:'output/'+shot+w+'.png'})
   await p.locator('[data-id=studio-21]').click()
   await p.screenshot({path:'output/'+shot+w+'-detail.png'})
   await p.close()
 }
})
