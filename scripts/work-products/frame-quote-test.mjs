import assert from 'node:assert/strict'
import {writeFile,readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {work,productOrigin,browser,done} from './helpers.mjs'
const results=[]
async function download(page,selector,name){
 const [file]=await Promise.all([page.waitForEvent('download'),page.locator(selector).click()])
 await file.saveAs(work+'/'+name)
 return readFile(work+'/'+name,'utf8')
}
try{
 for(const [width,height] of [[1440,900],[390,844],[320,568]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<600}),p=await context.newPage()
  p.setDefaultTimeout(5000)
  const result={width,height,browser:browser.version()}
  try{
   await p.goto(productOrigin+'/studies/frame-studio/',{waitUntil:'domcontentloaded'})
   await p.locator('[data-id="sample-101"]').waitFor({state:'attached'})
   if(await p.locator('[data-id="sample-101"]').isVisible())await p.locator('[data-id="sample-101"]').click()
   const name='frame-quote-'+width+'.html'
   await download(p,'#quote-download',name)
   const q=await context.newPage();q.setDefaultTimeout(3500)
   await q.goto(pathToFileURL(work+'/'+name).href,{waitUntil:'load'})
   await q.locator('.original-download').scrollIntoViewIfNeeded()
   result.layout=await q.locator('.original-download').evaluate(el=>{
    const r=el.getBoundingClientRect(),target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
    return {hit:el===target||el.contains(target),target:target?.outerHTML.slice(0,250),link:{x:r.x,y:r.y,width:r.width,height:r.height},overflow:document.documentElement.scrollWidth-innerWidth,total:document.querySelector('.total').textContent}
   })
   await q.screenshot({path:work+'/frame-quote-'+width+'.jpg',quality:90})
   const image='frame-original-'+width+'.svg'
   await download(q,'.original-download',image)
   assert.equal(await readFile(work+'/'+image,'utf8'),await readFile('docs/studies/frame-studio/assets/mountain.svg','utf8'))
   assert.equal(result.layout.hit,true,'Original image link receives the pointer')
   assert.equal(result.layout.overflow,0)
   assert.match(result.layout.total,/1,134/)
   if(await p.locator('#back-list').isVisible())await p.locator('#back-list').click()
   await p.locator('#new-job').click()
   const add=p.getByRole('button',{name:'Add original artwork',exact:true})
   result.upload=await add.evaluate(button=>{
    const box=button.getBoundingClientRect(),range=document.createRange()
    range.selectNodeContents(button.querySelector('.photo-placeholder'))
    const parts=[...range.getClientRects()].filter(r=>r.width&&r.height)
    return {width:box.width,height:box.height,fits:parts.length>0&&parts.every(r=>r.top>=box.top&&r.bottom<=box.bottom&&r.left>=box.left&&r.right<=box.right)}
   })
   assert(result.upload.fits,'Camera and label stay inside the upload button')
   const [picker]=await Promise.all([p.waitForEvent('filechooser'),width<600?add.tap():add.click()])
   await picker.setFiles('docs/studies/frame-studio/assets/city.svg')
   await p.locator('#photo-label').filter({hasText:'city.svg'}).waitFor()
   await p.reload()
   await p.locator('#photo-label').filter({hasText:'city.svg'}).waitFor()
   assert(await p.locator('#photo-preview img').evaluate(img=>img.naturalWidth>0))
   result.status='passed'
  }catch(error){result.status='failed';result.error=error.message}
  finally{results.push(result);await context.close()}
  console.log(width,result.status,result.layout?.hit)
 }
}finally{
 await writeFile(work+'/frame-quote-results.json',JSON.stringify(results,null,2)+'\n')
 await done()
}
assert.equal(results.filter(r=>r.status==='failed').length,0,'Quote image must remain downloadable in every viewport')
