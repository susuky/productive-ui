const {open,select}=require('./drawing.cjs')
require('./browser.cjs')(async ctx=>{
 const {page,grab,width}=ctx
 try {
 await open(ctx)
 await grab('harbor')
 await select(ctx)
 await grab('sail')
 console.log(width,await page.evaluate(()=>[window.svgEditor.svgCanvas.getSelectedElements().map(e=>e.id),document.querySelector('#workarea').getBoundingClientRect().toJSON()]))
 } catch(e){ console.log(String(e)); await grab('basefail') }
})
