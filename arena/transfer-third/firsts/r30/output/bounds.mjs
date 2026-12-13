import {run} from './env.mjs'
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
const dir='output/bounds'
await mkdir(dir,{recursive:true})
async function save(p,name){
  const d=p.waitForEvent('download')
  await p.locator('#exportWork').click()
  await(await d).saveAs(dir+'/'+name)
  return JSON.parse(await readFile(dir+'/'+name,'utf8'))
}
await run(async open=>{
  const page=await open(1200,760)
  const click=sel=>page.locator(sel).click()
  await click('#toggle')
  await page.locator('#note').fill('東區')
  await click('#alternatives button')
  assert.equal(await page.locator('#value').textContent(),'2')
  const data=await save(page,'unmarked.json')
  assert.deepEqual(data.selectedPath,['branches',1,'stops',1,'books',1,'copies'])
  assert.equal(data.bookmarks.length,1)
  console.log('PASS same-title quick link, independent unmarked selection')
  for(const [w,h] of [[320,480],[390,680],[768,710],[805,580],[1050,700]]){
    const p=await open(w,h,w<770)
    await p.locator('#workfile').setInputFiles('output/first/desktop.work.json')
    await p.waitForTimeout(160)
    const geometry=await p.evaluate(()=>{
      const q=s=>document.querySelector(s)
      const b=s=>q(s).getBoundingClientRect()
      const note=b('#note')
      const row=b('.marked-now .jsoneditor-value')
      const toolbar=b('button.jsoneditor-modes')
      const search=b('.jsoneditor-search')
      const crumb=q('.jsoneditor-treepath').textContent
      return {noteBottom:note.bottom,cellY:row.top,field:q('#field').textContent,treeBottom:b('div.jsoneditor-tree').bottom,menuGap:search.left-toolbar.right,width:document.documentElement.scrollWidth,crumb}
    })
    console.log(w,geometry)
    await p.screenshot({path:dir+'/'+w+'.png'})
    assert.equal(geometry.width,w)
    assert(geometry.noteBottom<=h)
    assert(geometry.treeBottom>geometry.cellY+20)
    assert.match(geometry.crumb,/copies/)
    assert(geometry.menuGap>=-1)
    if(w===320){
      const searchField=p.locator('.jsoneditor-search input')
      await searchField.tap()
      await searchField.fill('copies')
      await searchField.press('Enter')
      await p.waitForTimeout(400)
      assert.match(await p.locator('.jsoneditor-results').textContent(),/6\s*results/)
      await p.screenshot({path:dir+'/search.png'})
      console.log('PASS mobile search')
    }
  }
  await page.locator('#workfile').setInputFiles(dir+'/unmarked.json')
  await page.waitForTimeout(250)
  assert.equal(await page.locator('#value').textContent(),'2')
  assert.equal(await page.locator('#note').isVisible(),false)
  await page.locator('#list button').first().click()
  assert.equal(await page.locator('#note').inputValue(),'東區')
  console.log('PASS unmarked selection persisted')
})
