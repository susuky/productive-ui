import {test,report,api} from './test-env.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const prefix=process.argv[2]||'edge'
await test(async({page,context,origin,width,height,phone,act,drag,committed})=>{
  const id=x=>page.getByTestId(x)
  const btn=name=>page.getByRole('button',{name,exact:true})
  const rows=()=>page.locator('svg text').allTextContents()
  const key=x=>page.keyboard.press(x)
  const panel=id('export-dialog'), viewport=page.getByRole('region',{name:'SVG preview'})
  const download=async()=>{
    const downloading=page.waitForEvent('download')
    await act(btn('download SVG'))
    const file=await downloading
    await file.saveAs('artifact.svg')
    const xml=fs.readFileSync('artifact.svg','utf8')
    const result=await page.evaluate(data=>{
      const doc=new DOMParser().parseFromString(data,'image/svg+xml')
      return {error:doc.querySelector('parsererror')?.textContent,rows:Array.from(doc.querySelectorAll('text'),t=>t.textContent),title:doc.querySelector('title')?.textContent,extra:doc.querySelectorAll('script,image,use,foreignObject').length}
    },xml)
    assert.equal(result.error,undefined)
    assert.equal(result.extra,0)
    assert.equal(result.title,file.suggestedFilename())
    assert.deepEqual(result.rows,await rows())
    return result
  }
  if(!phone){
    await act(id('file-button'))
    await act(btn('[new drawing]'))
    const input=page.locator('input')
    await input.fill('Plan A & B')
    await key('Enter')
    await page.waitForURL(/local/)
    await act(id('file-button'))
    await act(id('tool-text'))
    await page.mouse.click(width/2-96,height/2)
    await page.keyboard.type('API & <orders> "quotes"')
    await key('Shift+Enter')
    await key('Shift+Enter')
    await page.keyboard.type('   nested   flow')
    await key('Enter')
    console.log('Named drawing',await committed())
  }else{
    await act(id('view-button'))
    await act(page.getByText('[go dark]'))
    await act(id('view-button'))
    await act(id('tool-boxes'))
    await drag(27,147,width-27,height-33)
    await act(id('tool-arrow'))
    assert.equal(await page.evaluate(()=>window.__asciiflow__.getToolMode()),6)
    await drag(42,174,width-45,height-61)
    assert.match(await committed(),/[▲▼◄►]/u)
  }
  const raw=await committed()
  console.log('Drawing bounds',raw.split('\n')[0].length,raw.split('\n').length)
  await act(id('export-button'))
  await act(btn('SVG preview'))
  await page.locator('svg text').first().waitFor()
  assert.equal((await rows()).join('\n'),raw)
  const checkView=async()=>{
    const b=await panel.boundingBox(),s=await page.locator('svg').boundingBox(),v=await viewport.boundingBox()
    console.log('bounds',b,s,v)
    assert.ok(b.x>=0 && b.width+b.x<=width+.1 && b.y+b.height<=height+.1)
    assert.ok(s.x>=v.x-.5 && s.y>=v.y-.5 && s.x+s.width<=v.x+v.width+.5 && s.y+s.height<=v.y+v.height+.5)
  }
  await checkView()
  if(!phone){
    const first=page.locator('svg text').first()
    const b=await first.boundingBox()
    await drag(b.x+1,b.y+b.height/2,b.x+36,b.y+b.height/2)
    const selection=await page.evaluate(()=>getSelection().toString())
    assert.equal(selection,'API')
    await key('Control+c')
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),selection)
    console.log('Drag select & copy',selection)
    const file=await download()
    console.log('Named SVG',file.title,file.rows)
    assert.ok(file.title.includes('Plan A & B'))
  }else{
    await act(btn('[100%]'))
    await drag(width-30,height-57,34,height-146)
    const pos=await viewport.evaluate(v=>[v.scrollLeft,v.scrollTop,v.scrollWidth,v.scrollHeight])
    console.log('Actual size touch pan',pos)
    assert.ok(pos[0]+pos[1]>0)
    await act(btn('[fit]'))
    await checkView()
  }
  const variants=['/* */','/***/','""" """','# hash','// slash','/// triple','-- dash',"' apostrophe",'``` backticks','indent','; semicolon','none']
  const options=phone?['``` backticks','/***/']:variants
  for(const v of options){
    await act(page.getByRole('button',{name:/^wrap:/}))
    await act(btn(v))
    const rendered=(await rows()).join('\n')
    const file=await download()
    assert.equal(file.rows.join('\n'),rendered)
    await act(btn('text preview'))
    assert.equal(await id('export-text').textContent(),rendered)
    await act(btn('SVG preview'))
    await checkView()
    console.log('Exact preview and file for wrapper',v)
  }
  if(!phone){
    await act(id('export-button'))
    await act(id('tool-boxes'))
    await page.evaluate(t=>navigator.clipboard.writeText(t),'<text>  &  XML  >  "safe"  </text>   ───  Ω   '.repeat(4)+'\n\n'+api+'\n\n'+'a'.repeat(175))
    await key('Control+v')
    await act(id('export-button'))
    await act(btn('SVG preview'))
    await checkView()
    const file=await download()
    assert.ok(file.rows.join('\n').includes('<text>  &  XML'))
    assert.ok(file.rows.some(s=>s.trim()===''))
    await act(btn('[100%]'))
    await viewport.hover()
    await page.mouse.wheel(455,0)
    await page.waitForTimeout(150)
    assert.ok(await viewport.evaluate(v=>v.scrollLeft>0))
    await act(btn('[fit]'))
    await checkView()
  }
  await report(page)
  await page.screenshot({path:prefix+'-'+width+'.png'})
  console.log('Edge cases passed',width)
})
