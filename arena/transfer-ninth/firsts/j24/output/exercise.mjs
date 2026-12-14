import {session,sizes,api} from './harness.mjs'
import assert from 'node:assert/strict'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import {readFile} from 'node:fs/promises'
const tag=process.argv[2]||'detail'
const wrappers=['none','star','star-filled','triple-quotes','hash','slash','three-slashes','dash','apostrophe','backticks','four-spaces','semicolon']
const payload='α   & <g>"Q"</g>   ┌─┐'+'─'.repeat(43)+'►\n\n'+' '.repeat(19)+'└─┘'+' '.repeat(43)+'X'
const focus=page=>page.evaluate(()=>[document.activeElement.tagName,document.activeElement.id,document.activeElement.getAttribute('aria-label')])
async function run(open,size){
 const {page,context,go,shot,paste,text,width,height,phone,action,id,errors}=await open(size)
 const button=name=>page.getByRole('button',{name})
 const download=button(/download SVG/)
 const region=page.getByRole('region',{name:'SVG preview'})
 const fields=page.locator('select')
 const rows=()=>region.locator('text').allTextContents()
 const toggle=()=>go('export-button')
 const inspect=async()=>{
  const r=await page.evaluate(auditInterface,{root:'[data-testid="export-dialog"]'})
  console.log(width,'audit',r.findings.map(f=>f.rule),await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight]))
 }
 await toggle()
 assert.equal(await download.isDisabled(),true)
 await toggle()
 if(!phone){
  await go('tool-text')
  await page.mouse.click(660,580)
  await page.keyboard.type('draft <&>')
  assert.equal(await text(),'')
  await page.keyboard.press('Shift+Tab')
  for(let i=0;i<18 && (await focus(page))[1]!=='export-trigger';i++)await page.keyboard.press('Shift+Tab')
  assert.equal((await focus(page))[1],'export-trigger')
  await page.keyboard.press('Enter')
  await page.waitForFunction(()=>document.activeElement.tagName==='SELECT')
  assert.equal((await rows()).join(''),'draft <&>')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowDown')
  console.log('keyboard selections',await fields.nth(0).inputValue(),await fields.nth(1).inputValue())
  for(let i=0;i<6;i++)await page.keyboard.press('Tab')
  console.log('keyboard button',await focus(page),await rows())
  assert.ok(await download.evaluate(n=>document.activeElement===n))
  const [item]=await Promise.all([page.waitForEvent('download'),page.keyboard.press('Enter')])
  assert.equal(item.suggestedFilename(),'asciiflow.svg')
  await page.keyboard.press('Escape')
  assert.equal((await focus(page))[1],'export-trigger')
  assert.equal(await text(),'')
  await page.locator('canvas').focus()
  await page.keyboard.type(' OK')
  await page.keyboard.press('Enter')
  assert.equal(await text(),'draft <&> OK')
  console.log('draft retained, continued and committed')
  await go('file-button')
  await page.getByText('[new drawing]').click()
  await page.locator('input').fill('Payments & API')
  await page.keyboard.press('Enter')
  console.log('location',page.url());await page.waitForURL(/local/)
  await go('file-button')
  await paste(payload)
  await toggle()
  let total=0
  for(const chars of ['basic','extended']){
   await fields.nth(0).selectOption(chars)
   for(const wrapper of wrappers){
    await fields.nth(1).selectOption(wrapper)
    const shown=(await rows()).join('\n')
    const [item]=await Promise.all([page.waitForEvent('download'),action(download)])
    const bytes=await readFile(await item.path(),'utf8')
    const decoded=await page.evaluate(xml=>Array.from(new DOMParser().parseFromString(xml,'image/svg+xml').querySelectorAll('text'),node=>node.textContent).join('\n'),bytes)
    assert.equal(decoded,shown)
    assert.equal(item.suggestedFilename(),'Payments & API.svg')
    await action(button('Text preview'))
    assert.equal(await id('export-text').textContent(),shown)
    await action(button('SVG preview'))
    assert.equal((await rows()).join('\n'),shown)
    total++
   }
  }
  console.log('text SVG matches',total,'combinations')
  const [file]=await Promise.all([page.waitForEvent('download'),action(download)])
  console.log('named export',file.suggestedFilename());assert.equal(file.suggestedFilename(),'Payments & API.svg')
  const xml=await readFile(await file.path(),'utf8')
  assert.ok(xml.includes('&lt;g&gt;'))
  assert.ok(xml.includes('&amp;'))
  await fields.nth(1).selectOption('none')
  assert.equal(await text(),payload.replace('\n\n','\n'+' '.repeat(66)+'\n'))
  await go('file-button')
  await page.getByText('default',{exact:false}).first().click()
  await page.waitForFunction(()=>__asciiflow__.getCommittedText()==='draft <&> OK')
  await toggle()
  assert.deepEqual(await rows(),['draft <&> OK'])
  console.log('default neighbor untouched')
 }else{
  const cdp=await context.newCDPSession(page)
  async function stroke(from,to){
   for(const [type,touchPoints] of [['touchStart',[from]],...Array.from({length:8},(_,k)=>['touchMove',[{x:from.x+(to.x-from.x)*(k+1)/8,y:from.y+(to.y-from.y)*(k+1)/8}]]),['touchEnd',[]]]){
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});await page.waitForTimeout(50)
   }
  }
  await stroke({x:45,y:185},{x:193,y:283})
  const drawn=await text();console.log(width,'drawn',drawn)
  assert.ok(drawn.includes('┌'))
  const edge=await id('export-button').boundingBox()
  console.log('edge',width,edge,await page.evaluate(({x,y,height})=>document.elementFromPoint(x+4,y+height/2)?.outerHTML,edge))
  await page.touchscreen.tap(edge.x+4,edge.y+edge.height/2)
  await region.waitFor()
  assert.equal((await rows()).join('\n'),drawn)
  await action(page.getByTitle('Undo'))
  assert.ok(await download.isDisabled())
  await action(page.getByTitle('Redo'))
  assert.equal((await rows()).join('\n'),drawn)
  await action(button('Text preview'))
  assert.equal(await id('export-text').textContent(),drawn)
  await action(button('SVG preview'))
  const [d]=await Promise.all([page.waitForEvent('download'),action(download)])
  console.log(width,'touch draw undo redo and download',d.suggestedFilename())
  await toggle()
  await action(page.getByTitle('Undo'))
  await paste(payload)
  await toggle()
  await fields.nth(1).selectOption('backticks')
  await shot(tag+'-wide')
  await action(button(/Zoom SVG/))
  const r=await region.boundingBox()
  await stroke({x:r.x+r.width-20,y:r.y+r.height/2},{x:r.x+14,y:r.y+r.height/2})
  await page.waitForTimeout(180)
  console.log('scroll in zoom',await region.evaluate(el=>[el.scrollLeft,el.scrollWidth,el.clientWidth]))
  await action(button(/Fit SVG/))
  await fields.nth(1).selectOption('none')
  assert.equal(await text(),payload.replace('\n\n','\n'+' '.repeat(66)+'\n'))
  console.log(width,'touch return retained text')
 }
 await inspect()
 for(const mode of [2,{factor:2,includeRoot:false}]){
  await page.evaluate(enlargeText,mode)
  await inspect()
  if(typeof mode==='number'&&width===320)await shot(tag+'-large')
  const [file]=await Promise.all([page.waitForEvent('download'),action(download)])
  console.log(width,'200% text download',file.suggestedFilename())
  await page.evaluate(restoreText)
 }
 assert.deepEqual(errors,[])
 await context.close()
 console.log(width,'PASS')
}
await session(async open=>{
 const reports=await Promise.allSettled(sizes.map(async(size,i)=>{await new Promise(r=>setTimeout(r,1000*i));await run(open,size)}))
 for(const [i,r] of reports.entries())if(r.status==='rejected'){console.log('failure',sizes[i],r.reason);process.exitCode=1}
})
