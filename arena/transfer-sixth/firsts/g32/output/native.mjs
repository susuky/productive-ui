import {test,sizes} from './test-lib.mjs'
import {strict as assert} from 'node:assert'
import {readFile,writeFile} from 'node:fs/promises'
const results={}
for(const root of ['input/product','site']){
 await test(root,async open=>{
  const p=await open(sizes[0])
  for(const [index,name] of ['front','spare'].entries()){
    await p.locator('#pages button').nth(index).click()
    const promise=p.waitForEvent('download')
    await p.click('#download')
    const d=await promise
    const f='output/'+(root==='site'?'final':'source')+'-'+name+'.svg'
    await d.saveAs(f)
    const svg=await readFile(f,'utf8')
    if(root==='site'){
      assert.equal(svg,results[name])
      await p.pdf({path:'output/final-'+name+'.pdf',preferCSSPageSize:true,printBackground:true})
      assert.equal(await p.evaluate(()=>new XMLSerializer().serializeToString(document.querySelector('#output svg'))),svg)
      console.log('Native SVG unchanged and print artwork identical',name)
    }else results[name]=svg
  }
  await p.context().close()
  if(root!=='site')return
  for(const size of sizes){
   const q=await open(size)
   const w=size[0],tap=async s=>q.locator(s)[w<700?'tap':'click']()
   const capture=async state=>q.screenshot({path:'output/final-'+w+'-'+state+'.png'})
   await capture('initial')
   await tap('[data-id=studio-21]')
   await q.locator('[name=x]').fill('96');await q.keyboard.press('Enter')
   await capture('overlap')
   await tap('summary');await capture('menu')
   if(w===1440)await q.keyboard.press('Escape')
   await q.evaluate(()=>{window.print=()=>window.dispatchEvent(new Event('beforeprint'))})
   await tap('#print')
   const facts=await q.evaluate(()=>[document.querySelectorAll('#output svg>g').length,document.querySelectorAll('#output svg :is(defs,pattern,[data-id])').length,document.querySelector('#output svg').getAttribute('width')])
   assert.deepEqual(facts,[9,0,'210mm'])
   console.log('Print control while overlapping',w,facts)
   if(w<700){await tap('#choose');await capture('list');await tap('#close-list')}
   await tap('#resolve')
   await capture('corrected')
   assert.equal(await q.inputValue('[name=x]'),'102')
   await q.context().close()
  }
 })
}
