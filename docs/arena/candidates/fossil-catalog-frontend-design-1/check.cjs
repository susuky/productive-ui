const {chromium} = require('playwright')
const {createServer} = require('node:http')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const fixture = require('./specimens.json')
const snapshots = process.argv.includes('--screens')
const serve = createServer((req,res)=>{
  const path = req.url==='/'?'index.html':req.url.slice(1)
  const mime={'index.html':'text/html','app.js':'text/javascript','plates.js':'text/javascript','fieldbook.css':'text/css','specimens.json':'application/json'}
  if(!mime[path]) return res.writeHead(404).end()
  res.writeHead(200,{'content-type':mime[path]+';charset=utf-8'})
  fs.createReadStream(path).pipe(res)
})
async function run(){
  await new Promise(resolve=>serve.listen(0,'127.0.0.1',resolve))
  const url = 'http://127.0.0.1:'+serve.address().port
  const browser = await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--disable-gpu']})
  console.log(browser.version())
  try {
    for (const [width,height] of [[1440,900],[390,640],[320,480]]) {
      const mobile = width < 850
      const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile})
      const page=await context.newPage()
      page.setDefaultTimeout(3000)
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      const $=selector=>page.locator(selector)
      const click = selector=>mobile?$(selector).tap():$(selector).click()
      async function checkView(name){
        const size=await page.evaluate(()=>document.documentElement.scrollWidth)
        assert.equal(size,width,name+' scrolls horizontally')
        await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())))
        if(snapshots) await page.screenshot({path:name+width+'.png',animations:'disabled'})
        assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('body *:not(input,.sr)')]
          .filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>e.id||e.className)),[],name+' clipped content')
      }
      async function download(selector) {
        const [file] = await Promise.all([page.waitForEvent('download'),click(selector)])
        return JSON.parse(fs.readFileSync(await file.path(),'utf8'))
      }
      const key='fieldbook-fossils-v1'
      const data=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
      const record = code=>'.record[value="PF-'+code+'"]'
      const pick = code=>'.toggle[value="PF-'+code+'"]'
      const reload=async()=>{
        await page.reload()
        await $('.record').first().waitFor()
      }
      const search=term=>$('#query').fill(term)
      const group=value=>$('#group').selectOption(value)

      await page.goto(url)
      await $('.record').first().waitFor()
      assert.equal(await $('.record').count(),8)
      await checkView('catalog')
      await page.keyboard.press('Tab')
      assert(await page.evaluate(()=>document.activeElement.matches(':focus-visible')))
      await click('#open-tray')
      assert(await $('#empty').isVisible())
      assert(await $('#download-tray').isDisabled())
      await page.keyboard.press('Escape')
      assert(await $('#tray').isHidden())
      await search('  DaCtYLIoceras ')
      assert.equal(await $('.record').count(),2)
      await click(pick('2101'))
      await search('beacoN cut')
      await group('Bivalve')
      assert.equal(await $('.record').count(),1)
      await click(pick('2102'))
      await group('Ammonite')
      assert(await $('#no-results').isVisible())
      await click('#reset')
      await search('Whitby Mudstone')
      assert.equal(await $('.record').count(),3)
      await click(record('2103'))
      await click('#pick')
      await click('#open-tray')
      assert.equal(await $('#picks tr').count(),3)
      assert.deepEqual(await download('#download-tray'),{specimens:fixture.specimens.slice(0,3)})
      await click('#picks button[aria-label*="2102"]')
      await checkView('tray')
      assert.equal(await $('#picks tr').count(),2)
      await click('#close')
      assert.deepEqual(await download('#download'),fixture)
      await reload()
      assert.equal(await $('#tray-count').textContent(),'2')
      assert.equal(await $('.record').count(),8)
      await click(record('2103'))
      await checkView('detail')
      await click('#edit')
      await checkView('editing')
      await $('#edit-length').fill('45.753')
      await $('#edit-width').fill('27.855')
      await $('#edit-note').fill('discard')
      await click('#cancel')
      assert.deepEqual(await download('#download'),fixture)
      await click('#edit')
      const save='#editor button[type=submit]'
      const revised={lengthMm:45.753,widthMm:27.855,note:'Check the base.\nMatrix “A” & <B>.'}
      await $('#edit-note').fill(revised.note)
      for(const [length,width] of [['0','11'],['-1.2','12'],['','1'],['13','0'],['1','-0.01'],['13','']]){
        await $('#edit-length').fill(length)
        await $('#edit-width').fill(width)
        await click(save)
        assert(await $('#errors').isVisible())
        assert(await $('#editor').isVisible())
      }
      assert.deepEqual(await download('#download'),fixture)
      await $('#edit-length').fill(String(revised.lengthMm))
      await $('#edit-width').fill(String(revised.widthMm))
      await click(save)
      const stored=await data()
      const updated=structuredClone(fixture)
      Object.assign(updated.specimens[2],revised)
      updated.history.push({id:'PF-2103',editedAt:stored.history.at(-1).editedAt,before:fixture.history[0].after,after:revised})
      assert.deepEqual(stored,updated)
      await click('#timeline summary')
      await $('#history').scrollIntoViewIfNeeded()
      await checkView('history')
      assert.equal(await $('#history li').count(),2)
      for (const entry of updated.history){
        for(const side of [entry.before,entry.after]){
          for(const value of Object.values(side)) assert((await $('#history').textContent()).includes(String(value)))
        }
      }
      await click('#edit')
      await click(save)
      assert.deepEqual(await data(),updated)
      if(mobile) await click('#back')
      await search('PF-2102')
      assert.equal(await $('.record').count(),1)
      assert.deepEqual(await download('#download'),updated)
      await click('#open-tray')
      assert((await $('#picks').textContent()).includes('45.753 mm'))
      assert((await $('#picks').textContent()).includes('27.855 mm'))
      assert.deepEqual(await download('#download-tray'),{specimens:[fixture.specimens[0],updated.specimens[2]]})
      await reload()
      await click('#open-tray')
      assert.deepEqual(await download('#download-tray'),{specimens:[fixture.specimens[0],updated.specimens[2]]})
      await click('#picks button[aria-label*="2101"]')
      await click('#continue')
      await reload()
      assert.equal(await $('#tray-count').textContent(),'1')
      await click(record('2103'))
      assert.equal(await $('#note').textContent(),revised.note)
      if(mobile) await click('#back')
      for(const item of updated.specimens) {
        if(item.id!=='PF-2103') await click('.toggle[value="'+item.id+'"]')
      }
      await click('#open-tray')
      await checkView('all')
      assert.equal((await download('#download-tray')).specimens.length,8)
      await click('#close')
      await page.evaluate(([k,v])=>{localStorage.clear();localStorage.setItem(k,JSON.stringify(v))},[key,updated])
      await reload()
      assert.equal(await $('#tray-count').textContent(),'0')
      await click(pick('2103'))
      await click('#open-tray')
      assert.deepEqual(await download('#download-tray'),{specimens:[updated.specimens[2]]})
      assert.deepEqual(await data(),updated)
      assert.deepEqual(errors,[])
      console.log('PASS',width,height)
      await context.close()
    }
  } finally {
    await browser.close()
  }
}
run().catch(err=>{ console.error(err); process.exitCode=1 }).finally(()=>serve.close())
