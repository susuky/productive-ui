const {launch,product,sizes}=require('../private/browser.cjs')
const fs=require('node:fs')
;(async()=>{
 const b=await launch(),report={errors:[],formats:{},engines:{}}
 try{
  const g=await product(b,'../inputs/graph-notes/product',sizes[0],report.errors)
  const p=g.page
  await p.locator('#review svg g.node').first().waitFor()
  await g.act('#editor');await p.waitForFunction(()=>document.activeElement.classList.contains('ace_text-input'))
  await p.keyboard.press('Control+a');await p.keyboard.insertText(fs.readFileSync('../private/graph-review.dot','utf8'))
  await p.waitForFunction(()=>document.querySelectorAll('#review svg g.node').length===7)
  const options=id=>p.locator('#'+id+' select option').allTextContents()
  const set=(id,v)=>p.locator('#'+id+' select').selectOption(v)
  for(const v of await options('engine')){
   await set('engine',v)
   await p.waitForFunction(()=>!document.querySelector('#review').classList.contains('working'))
   await p.waitForTimeout(125)
   report.engines[v]=await p.evaluate(()=>({error:document.querySelector('#review.error #error')?.textContent,nodes:document.querySelectorAll('#review svg g.node').length,edges:document.querySelectorAll('#review svg g.edge').length}))
  }
  await set('engine','dot')
  for(const v of await options('format')){
    await set('format',v)
    await p.waitForFunction(()=>!document.querySelector('#review').classList.contains('working'))
    await p.waitForTimeout(150)
    report.formats[v]=await p.evaluate(()=>({download:document.querySelector('#download').download,svg:document.querySelectorAll('#review svg').length,png:document.querySelectorAll('#review img').length,preview:document.querySelector('#review #text')?.innerText.slice(0,100)}))
  }
  await set('format','svg')
  await p.locator('#review svg g.node').first().waitFor()
  const blocked=[]
  p.on('requestfailed',request=>blocked.push(new URL(request.url()).origin))
  await g.act('#share')
  await p.locator('#shareurl').waitFor()
  const link=await p.locator('#shareurl').inputValue()
  report.share={blocked,hasCompressed:new URL(link).searchParams.has('compressed')}
  const receiver=await product(b,'../inputs/graph-notes/product',sizes[0],report.errors)
  await receiver.page.goto(link);await receiver.page.locator('#review svg g.node').first().waitFor()
  report.share.received=await receiver.page.locator('#review svg g.node > title').allTextContents()
  await receiver.context.close()
 }finally{fs.writeFileSync('formats.json',JSON.stringify(report,null,2)+'\n');console.log(report);await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
