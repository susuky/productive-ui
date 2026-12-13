const {main,file,dump}=require('./base.cjs')
main(async({start,w,write})=>{
 const e=await start()
 const {p,act,shot,snapshot,open,controls}=e
 await open('A.svg','box')
 await act('#palette-toggle');await act('#palette-new');await shot('new')
 write('new',(await controls()).filter(a=>a[1].includes('palette')||a[0]==='TEXTAREA'))
 write('labels',await p.locator('body').innerText())
})
