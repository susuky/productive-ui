require('./browser.cjs')(async ({page,base,assert})=>{
 for (const width of [1440,390,320]){
   const p=await page(width)
   p.on('console',msg=> {if(msg.type()==='error') console.log(msg.text())})
   p.on('pageerror',err=>console.log(err))
   await p.goto(base+'site/#fixtures/workshop.sqlite')
   await p.locator('#result tbody').waitFor()
   await p.shot('preview-'+width)
   console.log('initial draft',await p.locator('#editor').innerText(), 'rows',await p.locator('#result tbody tr').count())
   await p.check('First preview')
   await p.context().close()
 }
})
