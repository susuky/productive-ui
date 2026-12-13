const test=require('./browser.cjs')
test(async open=>{
 const p=await open(1280,800)
 await p.locator('#storage_ok').click()
 const show=()=>p.evaluate(()=>{
   const info=[]
   let el=document.activeElement
   while(el){info.push([el.tagName,el.id]);el=el.shadowRoot?.activeElement}
   return info
 })
 console.log('active',await show())
 for(let i=1;i<32;i++){
   await p.keyboard.press('Tab')
   const nodes=await show()
   console.log(i,nodes)
   if(nodes.some(a=>a.includes('launch')))break
 }
 console.log('width',await p.evaluate(()=>[document.body.scrollWidth,innerWidth]))
})
