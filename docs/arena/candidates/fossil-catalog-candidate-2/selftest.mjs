import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../../../confirmation-guidance/candidate/skills/productive-ui/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../../../confirmation-guidance/candidate/skills/productive-ui/scripts/text-enlargement.mjs'
const server=createServer((req,res)=>{
 const files=['index.html','style.css','specimens.json','app.js','plates.js']
 const file=req.url==='/'?'index.html':req.url.slice(1)
 if (!files.includes(file)) return res.writeHead(404).end()
 res.setHeader('Content-Type',({'json':'application/json','html':'text/html','css':'text/css','js':'text/javascript'})[file.split('.')[1]]+'; charset=utf-8')
 res.end(readFileSync(new URL(file,import.meta.url)))
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']})
console.log(browser.version())
mkdirSync('evidence',{recursive:true})
async function start(width,height){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<=800})
 const page=await ctx.newPage()
 page.setDefaultTimeout(2800)
 page.on('pageerror',e=>console.error('ERROR',e))
 await page.goto(url)
 await page.waitForSelector('#records button')
 return page
}
const shot=async(page,label)=>page.screenshot({path:'evidence/'+label+'.jpg',quality:88})
try {
for(const [w,h] of process.argv.includes('--resume') ? [] : [[1440,900],[390,640],[320,480]]){
 const p=await start(w,h)
 const click=sel=>p.locator(sel).first().click()
 const add=id=>click('.select[value="PF-'+id+'"]')
 await shot(p,'catalog-'+w)
 await add(2101);await add(2103)
 await click('#tray-toggle')
 await shot(p,'tray-'+w)
 if (process.argv.includes('--layouts')){
   await p.addStyleTag({content:`
    @media(min-width:801px){main.shell{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)}#inspector{grid-column:1;grid-row:1}#catalog{grid-column:2}}
    #picks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
    #picks li{display:block;position:relative;border:1px solid #ccc}
    .compare{display:flex;flex-direction:column;text-align:center;width:100%}
    .compare .thumb{width:60%;height:auto;aspect-ratio:1}
    .compare .name{padding:0;min-height:6rem}
    .remove{position:absolute;right:0;top:0;background:white}
    .stats{grid-template-columns:1fr;gap:.25rem}
   `})
   await shot(p,'alternative-'+w)
   await click('.remove')
   await click('.compare')
   await p.close()
   continue
 }
 const data=JSON.parse(readFileSync(new URL('specimens.json',import.meta.url)))
 const stored=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('fieldbook-fossils-v1')))
 const fits=()=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
 const json=async sel=>{
   const [file]=await Promise.all([p.waitForEvent('download'),click(sel)])
   return JSON.parse(readFileSync(await file.path()))
 }
 const fill=(sel,value)=>p.locator(sel).fill(value)
 assert.equal(await fits(),0)
 const axe=await new AxeBuilder({page:p}).analyze()
 const audit=await p.evaluate(auditInterface)
 console.log('audit',w,JSON.stringify(audit).slice(0,230),axe.violations.map(v=>[v.id,v.nodes[0].target]))
 for(const options of [2,{factor:2,includeRoot:false}]){
  await p.evaluate(enlargeText,options)
  console.log('enlarged',w,JSON.stringify(options),await fits())
  if(w===320) await shot(p,'enlarged-'+(options===2?'root':'fixed'))
  await p.evaluate(restoreText)
 }
 await click('#close-tray')
 await fill('#query','Beacon')
 await p.selectOption('#group','Bivalve')
 await add(2102)
 await fill('#query','xyz')
 assert.equal(await p.locator('#no-match').isVisible(),true)
 await click('#tray-toggle')
 assert.deepEqual(await json('#tray-json'),{specimens:[data.specimens[0],data.specimens[2],data.specimens[1]]})
 await p.locator('.remove').last().click()
 await p.locator('.compare').last().click()
 await shot(p,'detail-'+w)
 assert.equal(await fits(),0)
 await click('#edit')
 await fill('#edit-length','0')
 await fill('#edit-width','-1.25')
 await fill('#edit-note','reject')
 await click('button[type=submit]')
 assert.equal(await p.locator('#editor').isVisible(),true)
 assert.equal(await stored(),null)
 await click('#cancel')
 assert.deepEqual(await json('#download'),data)
 await click('#edit')
 await fill('#edit-length','40.125')
 await fill('#edit-width','34.78')
 await fill('#edit-note','A <test>\nLine 2')
 await shot(p,'editing-'+w)
 await click('button[type=submit]')
 const current=await stored()
 assert.equal(current.history.length,2)
 assert.deepEqual(current.history[0],data.history[0])
 assert.deepEqual(current.history[1].before,data.history[0].after)
 const revised={lengthMm:40.125,widthMm:34.78,note:'A <test>\nLine 2'}
 assert.deepEqual(current.history[1].after,revised)
 assert.deepEqual(current.specimens[2],{...data.specimens[2],...revised})
 assert.deepEqual(current.specimens[1],data.specimens[1])
 await click('summary')
 assert.match(await p.innerText('#history'),/40.125/)
 await click('#edit')
 await click('button[type=submit]')
 assert.deepEqual(await json('#download'),current)
 await click('#back')
 assert.deepEqual(await json('#tray-json'),{specimens:[current.specimens[0],current.specimens[2]]})
 await p.reload()
 await p.waitForSelector('#records .select')
 await click('#tray-toggle')
 assert.match(await p.innerText('#picks'),/40.125/)
 assert.equal(await p.locator('.compare').count(),2)
 await click('.remove')
 await click('.remove')
 assert.equal(await p.locator('#empty-tray').isVisible(),true)
 await click('#close-tray')
 assert.equal(await p.locator('.record').count(),8)
 await p.locator('.record').last().focus()
 await p.keyboard.press('Enter')
 assert.equal(await p.innerText('#accession'),'PF-2108')
 assert.match(await p.innerText('#note'),/\nCheck the worn margin/)
 await p.close()
 console.log('PASS',w)

}

// Resume an existing starter catalog. A blocked write must keep both records
// and history untouched while the user corrects the draft.
const resume=await start(390,640)
const existing=JSON.parse(readFileSync(new URL('specimens.json',import.meta.url)))
existing.specimens[0].widthMm=31.432
existing.specimens[0].note='Long-standing label\nLine 2'
existing.history.push({id:'PF-2101',editedAt:'2026-09-30T12:00:00Z',
  before:{lengthMm:38.45,widthMm:31.2,note:'Fine ribs. Aperture partly buried.'},
  after:{lengthMm:38.45,widthMm:31.432,note:'Long-standing label\nLine 2'}})
await resume.evaluate(data => localStorage.setItem('fieldbook-fossils-v1',JSON.stringify(data)),existing)
await resume.reload()
await resume.locator('.record').first().tap()
assert.equal(await resume.innerText('#width'),'31.432 mm')
await resume.tap('#edit')
await resume.fill('#edit-width','55')
await resume.tap('#back')
await resume.locator('.record').nth(1).tap()
await resume.tap('#back')
await resume.locator('.record').first().tap()
assert.equal(await resume.inputValue('#edit-width'),'55')
await resume.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error('disk full')}})
await resume.tap('button[type=submit]')
assert.match(await resume.innerText('#problem'),/Could not save/)
assert.equal(await resume.inputValue('#edit-width'),'55')
assert.deepEqual(await resume.evaluate(()=>JSON.parse(localStorage.getItem('fieldbook-fossils-v1'))),existing)
await resume.reload()
await resume.locator('.record').first().tap()
assert.equal(await resume.innerText('#width'),'31.432 mm')
console.log('PASS stored starter, draft return, rejected save, reload')
await resume.close()

}finally{await browser.close();server.close()}

