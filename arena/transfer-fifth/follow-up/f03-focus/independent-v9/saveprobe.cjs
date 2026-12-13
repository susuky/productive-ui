const {main,file}=require('./base.cjs')
main(async({start,w,write,mobile})=>{
 const e=await start(),{p,open,act,key,snapshot,shot,settle}=e
 await open('A.svg','box')
 await act('#svgcontent #box');await key('ArrowLeft')
 await act('#main_button')
 const dl=p.waitForEvent('download',{timeout:4200}).catch(()=>null)
 await act('#tool_save');await p.waitForTimeout(350);await shot('dialog')
 if(await p.getByRole('dialog').isVisible()){
  write('dialog',await p.getByRole('dialog').ariaSnapshot())
  const ok=p.getByRole('dialog').getByRole('button',{name:/^(Ok|Save|Yes)$/i}).first()
  if(await ok.isVisible()){if(mobile)await ok.tap();else await ok.click()}
 }
 const item=await dl
 write('download',item?.suggestedFilename())
 if(item)await item.saveAs(file(w+'-regular.svg'))
 await snapshot('regular')
})
