import {test,api,report} from './test-env.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const prefix=process.argv[2]||'check'
await test(async({page,context,origin,width,height,phone,act,drag,committed})=>{
  const id=x=>page.getByTestId(x)
  const btn=name=>page.getByRole('button',{name,exact:true})
  const key=s=>page.keyboard.press(s)
  const focus=()=>page.evaluate(()=>document.activeElement?.textContent.slice(0,40))
  async function keyboardTo(testid){
    for(let i=0;i<26;i++){
      if(await id(testid).evaluate(el=>document.activeElement===el))return
      await key('Tab')
    }
    throw new Error('could not reach '+testid)
  }
  async function openExport(){
    if(phone) {
      await act(id('export-button'))
      console.log('Single tap on export')
    }else{
      await keyboardTo('export-button')
      await key('Enter')
    }
    await id('export-dialog').waitFor()
  }
  async function rows(p){return p.locator('svg text').allTextContents()}
  async function artifact(text,save=false,keyboard=false){
    const download=page.waitForEvent('download')
    if(keyboard)await key('Enter');else await act(btn('download SVG'))
    const result=await download
    await result.saveAs('artifact.svg')
    console.log('Downloaded',result.suggestedFilename(),fs.statSync('artifact.svg').size)
    assert.ok(result.suggestedFilename().endsWith('.svg'))
    const standalone=await context.newPage()
    await standalone.goto(origin+'/artifact.svg')
    assert.equal(await standalone.locator('parsererror').count(),0)
    const lines=await rows(standalone)
    assert.equal(lines.join('\n'),text)
    const stats=await standalone.evaluate(async()=>{
      await document.fonts.ready
      const svg=document.documentElement,r=svg.viewBox.baseVal
      const nodes=Array.from(document.querySelectorAll('text'))
      const bounds=nodes.map(t=>t.getBBox())
      const range=document.createRange()
      range.selectNodeContents(nodes[Math.min(nodes.length-1,2)])
      getSelection().removeAllRanges();getSelection().addRange(range)
      return {
        name:svg.nodeName,ns:svg.namespaceURI,
        font:Array.from(document.fonts).map(f=>[f.family,f.status]),
        box:[r.width,r.height],
        clipped:bounds.filter(b=>b.x<0 || b.y<0 || b.x+b.width>r.width || b.y+b.height>r.height).length,
        selection:getSelection().toString(),
        images:svg.querySelectorAll('image,script,foreignObject,use').length,
        external:performance.getEntriesByType('resource').filter(e=>e.name.startsWith('http')).map(e=>e.name)
      }
    })
    console.log('Independently opened',JSON.stringify(stats))
    assert.equal(stats.ns,'http://www.w3.org/2000/svg')
    assert.equal(stats.clipped,0)
    assert.equal(stats.images,0);assert.deepEqual(stats.external.filter(name=>name!==origin+'/favicon.ico'),[])
    assert.equal(stats.font[0][1],'loaded')
    assert.equal(stats.selection,lines[Math.min(lines.length-1,2)])
    if(save)fs.copyFileSync('artifact.svg',prefix+'-'+width+'.svg')
    await standalone.close()
  }
  const x=width/2,y=height/2
  await openExport()
  await act(btn('SVG preview'))
  await page.getByRole('status').waitFor()
  assert.equal(await btn('download SVG').count(),0)
  await act(id('export-button'))
  await act(id('tool-boxes'))
  await drag(x-80,y-47,x+80,y+44)
  const box=await committed()
  assert.ok(box.includes('└'))
  if(!phone){
    await key('Control+z')
    await page.evaluate(text=>navigator.clipboard.writeText(text),api)
    await key('Control+v')
    assert.equal(await committed(),api)
  }
  const drawing=await committed()
  await openExport()
  if(!phone){
    console.log('Keyboard focus on export open',await focus())
    for(let i=0;i<4;i++)await key('Tab')
    console.log('Next action',await focus())
    await key('Enter')
  }else await act(btn('SVG preview'))
  await page.locator('svg text').first().waitFor()
  assert.equal((await rows(page)).join('\n'),drawing)
  await page.evaluate(()=>document.fonts.ready)
  console.log('Layout',await page.evaluate(()=>[...document.querySelectorAll('#export-panel, #export-panel button, #export-panel svg')].map(el=>[el.tagName,el.tagName==='BUTTON'?el.innerText:'',...['x','y','width','height'].map(k=>Math.round(el.getBoundingClientRect()[k]))])))
  await page.screenshot({path:prefix+'-'+width+'.png'})
  await report(page)
  if(!phone){await key('Tab'); console.log('Tab to',await focus())}
  await artifact(drawing,true,!phone)
  if(!phone){
    await key('Escape')
    assert.equal(await page.locator('svg').count(),0)
    await key('Shift+Tab')
    await key('Shift+Tab')
    await key('Shift+Tab')
    await key('Shift+Tab')
    console.log('Changing characters via keyboard',await focus())
    await key('Enter');await key('ArrowDown');await key('Enter')
    await key('Tab');await key('Enter');await key('End');await key('Enter')
    await key('Tab');await key('Tab');await key('Tab');await key('Enter')
  }else{
    await act(btn('character set: extended'))
    await act(btn('basic'))
    await act(btn('wrap: none'))
    await act(page.getByRole('button',{name:/semicolon/}))
  }
  await page.locator('svg text').first().waitFor()
  const changed=(await rows(page)).join('\n')
  console.log('Changed SVG',changed)
  assert.ok(changed.startsWith('; +'))
  await act(id('copy-to-clipboard'))
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),changed)
  await act(btn('text preview'))
  assert.equal(await id('export-text').textContent(),changed)
  await act(btn('SVG preview'))
  await artifact(changed)
  await act(id('export-button'))
  assert.equal(await committed(),drawing)
  await act(id('tool-arrow'))
  await drag(x-100,y+58,x-44,y+112)
  const edited=await committed()
  assert.notEqual(edited,drawing)
  await openExport()
  await act(btn('SVG preview'))
  assert.notEqual((await rows(page)).join('\n'),changed)
  await act(id('export-button'))
  await act(page.getByTitle('Undo'))
  assert.equal(await committed(),drawing)
  await act(page.getByTitle('Redo'))
  assert.equal(await committed(),edited)
  await page.reload()
  await page.locator('canvas').waitFor()
  assert.equal(await committed(),edited)
  await openExport()
  await act(btn('SVG preview'))
  assert.ok((await rows(page))[0].startsWith('; '))
  console.log('Edit after export, undo, redo, reload and settings passed')
})
