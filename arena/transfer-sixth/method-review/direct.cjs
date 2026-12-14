const {launch,product,sizes}=require('../private/browser.cjs')
const fs=require('node:fs')
;(async()=>{
 const b=await launch()
 try {for (const size of sizes){
  const d='label-sheet-'+size[0],report={size,errors:[],sides:[]}
  for(const side of ['Front','Back']){
   const env=await product(b,'../inputs/label-sheet/product',size,report.errors)
   const {page,act,open}=env
   await page.locator('#list button').first().waitFor()
   await act('summary');await open('#import',d+'/afterShape.json');await page.getByText('Night studio, 北場',{exact:true}).waitFor()
   await act(page.getByRole('button',{name:side,exact:true}))
   await act(page.locator('#list button').nth(side==='Front'?3:0))
   await act('#save');await page.reload();await page.locator('#list button').first().waitFor()
   const state=async p=>({page:await p.locator('#pages [aria-pressed=true]').innerText(),selection:await p.locator('#number').innerText(),text:await p.locator('#text').inputValue(),date:await p.locator('#date').inputValue()})
   const row={side,local:await state(page)};report.sides.push(row)
   await act('summary');await env.download('#export',d+'/'+side+'.project.json')
   const receiver=await product(b,'../inputs/label-sheet/product',size,report.errors)
   await receiver.page.locator('#list button').first().waitFor()
   await receiver.act('summary');await receiver.open('#import',d+'/'+side+'.project.json')
   await receiver.page.getByText('Night studio, 北場',{exact:true}).waitFor()
   row.receiver=await state(receiver.page);await receiver.context.close()
   row.initial=await page.locator('#output svg').count()
   await page.evaluate(()=>window.addEventListener('beforeprint',()=>console.info('native-print',document.querySelectorAll('#output svg > g').length),{once:true}))
   const event=page.waitForEvent('console',{predicate:m=>m.text().startsWith('native-print'),timeout:4500})
   await act('#print');row.event=(await event).text()
   const svg=await page.locator('#output svg').evaluate(e=>new XMLSerializer().serializeToString(e))
   fs.writeFileSync(d+'/'+side+'.direct.svg',svg)
   row.matchesNativeSVG=svg===fs.readFileSync(d+'/'+side+'.svg','utf8')
   await env.context.close()
  }
  fs.writeFileSync(d+'/direct.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report))
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
