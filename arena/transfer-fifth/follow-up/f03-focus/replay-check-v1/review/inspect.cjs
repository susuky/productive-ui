const {run,screens,record}=require('./lib.cjs')
run('observe',['test'],[screens[0],screens[2]],async({dir,log,page,shape,note,act,settle})=>{
const box=await page.locator('#svgcontent').boundingBox()
console.log(dir,box,await page.locator('#svgcontent').evaluate(e=>e.outerHTML.slice(0,620)))
await act('#palette-toggle');await note('opened-palette',true)
await act('#palette-new');await note('palette-settings',true)
const dialog=await page.locator('#palette-dialog').evaluate(e=>e.outerHTML)
record(dir,'dialog.json',dialog);console.log(dialog.slice(0,2400))
})
