const {main,file,dump}=require('./base.cjs')
main(async({start,w,write})=>{
 const e=await start()
 const {p,act,key,shot,snapshot,open,controls}=e
 await open('A.svg','box')
 await act('#svgcontent #sign')
 await shot('sign');dump(w+'-sign',await controls())
 await act('#palette-toggle')
 await shot('palette');dump(w+'-palette',await controls())
 await act('#palette-toggle')
 await act('#main_button');await act('#tool_open');await p.waitForTimeout(250)
 await shot('confirm');dump(w+'-confirm',await controls())
 write('dialog',await p.getByRole('dialog').ariaSnapshot({timeout:800}).catch(e=>e.message), await p.locator('[role=dialog]').allTextContents())
})
