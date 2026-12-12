import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import AxeBuilder from '@axe-core/playwright'
const types = {js:'text/javascript', html:'text/html', css:'text/css',json:'application/json'}
const server = createServer(async ({url},res)=>{
 const file = url === '/'?'index.html':url.slice(1)
 if(!/^[\w.-]+\.(html|css|js|json)$/.test(file)){res.writeHead(404).end();return}
 try {res.setHeader('Content-Type',types[file.split('.').at(-1)]); res.end(await readFile(new URL(file,import.meta.url)))}
 catch {res.writeHead(404).end()}
})
await new Promise(done=>server.listen(0,'127.0.0.1',done))
const address = 'http://127.0.0.1:'+server.address().port
const fixture = JSON.parse(await readFile(new URL('specimens.json',import.meta.url),'utf8'))
const browser = await chromium.launch({channel:'chrome'})
console.log('Browser',browser.version())
try {
for (const [width,height] of [[1440,900],[390,640],[320,480]]) {
 const mobile = width < 800
 const context = await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile})
 const page = await context.newPage()
 page.setDefaultTimeout(2600)
 page.on('pageerror',e=>console.error('Page error',e))
 const $ = query=>page.locator(query)
 const act = async query=>mobile?$(query).tap():$(query).click()
 await page.goto(address)
 await $('#records button').first().waitFor()
 const read = () => page.evaluate(()=>JSON.parse(localStorage.getItem('fieldbook-fossils-v1')))
 const within = async label=>{
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  assert.equal(overflow,0,label+' overflows')
 }
 const download = async selector=>{
  const waiting=page.waitForEvent('download')
  await act(selector)
  const file=await waiting
  return JSON.parse(await readFile(await file.path(),'utf8'))
 }
 const pick = id=>act('[data-id="PF-'+id+'"] .pick')
 const open = id=>act('[data-id="PF-'+id+'"] .inspect')
 const back = async()=>{if(mobile)await act('#close')}
 const check = async state=>{
  await within(state)
  if(process.env.UI_GUIDANCE){
   const {auditInterface}=await import(process.env.UI_GUIDANCE+'/scripts/audit-interface.mjs')
   const {enlargeText,restoreText}=await import(process.env.UI_GUIDANCE+'/scripts/text-enlargement.mjs')
   const audit=await page.evaluate(auditInterface)
   const axe=await new AxeBuilder({page}).analyze()
   console.log(width,state,'audit',audit.findings.length,JSON.stringify(audit.findings).slice(0,250),'axe',axe.violations.map(v=>[v.id,v.nodes[0].target]))
   for(const opts of [2,{factor:2,includeRoot:false}]){
    await page.evaluate(enlargeText,opts)
    const bigger=await page.evaluate(auditInterface)
    console.log('2x',await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),JSON.stringify(bigger.findings).slice(0,170))
    await page.evaluate(restoreText)
   }
  }
 }
 await check('catalog')
 await $('#query').fill('dacty')
 assert.equal(await $('#records li').count(),2)
 await pick(2101)
 await pick(2103)
 await $('#query').fill('missing')
 assert.ok(await $('#empty').isVisible())
 await act('#reset')
 await $('#group').selectOption('Trilobite')
 await $('#query').fill('kestrel')
 await pick(2108)
 await act('#tray-tab')
 await check('tray')
 const chosen = fixture.specimens.filter((s,i)=>[0,2,7].includes(i))
 assert.deepEqual((await download('#export')).specimens,chosen)
 await page.reload()
 await act('#tray-tab')
 assert.equal(await $('#records li').count(),3)
 await open(2103)
 await act('#edit')
 await $('#edit-length').fill('35.435')
 await $('#edit-width').fill('0')
 await $('#edit-note').fill('Changed\nTwice “4”.')
 await act('#save')
 assert.equal(await $('#error').isVisible(),true)
 assert.deepEqual((await read()).specimens,fixture.specimens)
 await $('#edit-width').fill('-3.1')
 await act('#save')
 assert.deepEqual((await read()).history,fixture.history)
 await $('#edit-width').fill('12')
 await $('#edit-length').fill('')
 await act('#save')
 assert.deepEqual((await read()).history,fixture.history)
 await act('#cancel')
 assert.deepEqual((await read()).specimens,fixture.specimens)
 await act('#edit')
 assert.equal(await $('#edit-length').inputValue(),'37.85')
 await $('#edit-length').fill('35.435')
 await $('#edit-width').fill('28.01')
 await $('#edit-note').fill('Changed\nTwice “4”.')
 await back()
 await open(2101)
 await back()
 await open(2103)
 await act('#edit')
 assert.equal(await $('#edit-length').inputValue(),'35.435')
 await check('editor')
 if(!mobile) {
  await page.evaluate(()=>{window.oldSave=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('Storage full')}})
  await act('#save')
  assert.equal(await $('#editor').isVisible(),true)
  assert.deepEqual((await read()).history,fixture.history)
  await page.evaluate(()=>{Storage.prototype.setItem=window.oldSave})
 }
 await act('#save')
 assert.equal(await $('#length').innerText(),'35.435 mm')
 const revised={lengthMm:35.435,widthMm:28.01,note:'Changed\nTwice “4”.'}
 const update={...chosen[1],...revised}
 await act('#edit')
 await act('#save')
 assert.equal((await read()).history.length,2)
 await back()
 await page.reload()
 await act('#tray-tab')
 await pick(2101)
 assert.deepEqual((await download('#export')).specimens,[update,chosen[2]])
 await open(2103)
 assert.equal(await $('#history li').count(),2)
 assert.equal(await $('#note').innerText(),update.note)
 await back()
 await act('#catalog-tab')
 await $('#group').selectOption('Bivalve')
 const full=await download('#download')
 const expected=structuredClone(fixture)
 expected.specimens[2]=update
 assert.deepEqual(full.specimens,expected.specimens)
 assert.deepEqual(full.history[0],fixture.history[0])
 assert.deepEqual(full.history[1].before,fixture.history[0].after)
 assert.deepEqual(full.history[1].after,revised)
 await act('#tray-tab')
 await pick(2103)
 await pick(2108)
 assert.ok(await $('#empty').isVisible())
 await act('#back')
 assert.equal(await $('#group').inputValue(),'Bivalve')
 if(!mobile){
  await $('#query').focus()
  await page.keyboard.press('Tab')
  assert.equal(await $('#group').evaluate(el=>el.matches(':focus-visible')),true)
  const legacy=structuredClone(fixture)
  legacy.specimens[5].note='Local change'
  await page.evaluate(data=>localStorage.setItem('fieldbook-fossils-v1',JSON.stringify(data)),legacy)
  await page.reload()
  await pick(2106)
  assert.deepEqual((await read()).specimens,legacy.specimens)
  assert.deepEqual((await read()).history,legacy.history)
 }
 console.log(width,'passed')

 await context.close()
}
}finally{await browser.close();server.close()}
