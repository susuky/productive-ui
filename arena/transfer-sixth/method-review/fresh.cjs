const {launch,product,sizes}=require('../private/browser.cjs')
const fs=require('node:fs'), path=require('node:path')
const source=path.resolve('../inputs/label-sheet/product')
;(async()=>{
 const b=await launch()
 try {for (const size of sizes) {
   const folder='./label-sheet-'+size[0]
   const report={size,errors:[],pages:[]}
   const sender=await product(b,source,size,report.errors)
   await sender.page.locator('#list button').first().waitFor()
   await sender.act(sender.page.getByRole('button',{name:'Spare',exact:true}))
   await sender.act(sender.page.locator('#list button').filter({hasText:'Volunteer'}))
   await sender.page.locator('#text').fill('Volunteer, 北側')
   await sender.act('#save')
   const old=await product(b,source,size,report.errors,sender.context)
   await old.page.locator('#list button').first().waitFor()
   report.sameOrigin={url:old.page.url(),sameContext:sender.context===old.context,selected:await old.page.locator('#number').textContent(),text:await old.page.locator('#text').inputValue(),page:await old.page.locator('#pages [aria-pressed=true]').textContent()}
   await sender.act('summary');await sender.download('#export',folder+'/old-on-root.json')
   await sender.context.close()
   for(const label of ['Front','Back']){
    const opened=await product(b,source,size,report.errors)
    const {page,act,open}=opened
    await page.locator('#list button').first().waitFor()
    await act('summary');await open('#import',folder+'/afterShape.json')
    await page.getByText('Night studio, 北場',{exact:true}).waitFor()
    await act(page.getByRole('button',{name:label,exact:true}))
    const row={label,events:[]};report.pages.push(row)
    page.on('console',e=>row.events.push(e.text()))
    await page.evaluate(()=>{for(const name of ['beforeprint','afterprint'])window.addEventListener(name,()=>console.info(name,document.querySelectorAll('#output svg > g').length))})
    row.beforePDF=await page.locator('#output svg').count()
    await page.emulateMedia({media:'print'})
    await page.pdf({path:folder+'/'+label+'.first.pdf',preferCSSPageSize:true,printBackground:true})
    await page.emulateMedia({media:'screen'})
    const art=()=>page.locator('#output svg').evaluate(s=>new XMLSerializer().serializeToString(s))
    const before=await art()
    row.beforeClick=await page.locator('#output svg > g').count()
    const click=page.waitForEvent('console',{predicate:msg=>msg.text().startsWith('beforeprint '),timeout:4000})
    await act('#print');await click
    const after=await art()
    row.afterClick=await page.locator('#output svg > g').count()
    fs.writeFileSync(folder+'/'+label+'.button.svg',after)
    row.matchesNative=after===fs.readFileSync(folder+'/'+label+'.svg','utf8')
    row.sameAsPreClick=before===after
    await opened.context.close()
   }
   fs.writeFileSync(folder+'/method.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report))
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
