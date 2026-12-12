const serve=require('./serve.cjs')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
serve(async(browser,root)=>{
 const page=await browser.newPage({serviceWorkers:'block'})
 await page.addInitScript(()=>{window.print=()=>{window.sent=true}})
 for(const [shape,result] of [['parallelogram','7 × 5 = 35'],['triangle','8 × 3 = 24'],['trapezoid','6 × 4 = 24']]){
  for(const kind of ['question','solution']){
   const file='site/productive-ui/apps/area-studio/'+(shape==='parallelogram'?'':shape+'-')+kind+'.pdf'
   if(shape!=='parallelogram'){
    await page.goto(root+'?shape='+shape)
    await page.click('#print')
    await page.click('#'+kind)
    assert(await page.evaluate(()=>window.sent))
    await page.evaluate(()=>document.fonts.ready)
    await page.pdf({path:file,printBackground:true,preferCSSPageSize:true})
   }
   const txt=execFileSync('pdftotext',[file,'-']).toString()
   const pages=execFileSync('pdfinfo',[file]).toString().match(/Pages:\s+(\d+)/)[1]
   console.log(file,pages,txt.replace(/\s+/g,' ').trim())
   assert.equal(pages,'1')
   assert(txt.toLowerCase().startsWith(shape))
   if(kind==='question'){
    assert(txt.includes('Area __________ square units'))
    assert(!txt.includes(result))
   }else{
    assert(txt.includes(result+' square units'))
    assert(txt.includes('no overlap or gap'))
   }
  }
 }
})
