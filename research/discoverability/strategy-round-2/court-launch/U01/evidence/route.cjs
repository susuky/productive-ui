const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const route='http://127.0.0.1:45687/productive-ui/apps/court-score/'
const result={when:new Date().toISOString(),route,assets:{},public:{}}
;(async()=>{
const browser=await chromium.launch({headless:true,args:['--disable-gpu']})
try{
 const p=await browser.newPage({viewport:{width:390,height:640},isMobile:true,hasTouch:true})
 p.setDefaultTimeout(4500)
 await p.goto(route+'#guide')
 await p.locator('#match:visible').waitFor()
 result.head=await p.evaluate(()=>({title:document.title,canonical:document.querySelector('[rel=canonical]').href,og:document.querySelector('[property="og:url"]').content,ld:JSON.parse(document.querySelector('[type="application/ld+json"]').textContent),h1:[...document.querySelectorAll('h1')].map(h=>h.textContent)}))
 assert.equal(result.head.canonical,result.head.ld.url)
 assert.equal(result.head.og,result.head.ld.url)
 assert.equal(result.head.canonical,require('../CONTEXT.json').public_url)
 for(const file of ['index.html','club.svg','UbuntuSans.ttf','sw.js','score.css','score.js','preview.jpg','phone.jpg','short.jpg','README.md','TASK.md','evidence.md','match.json','deuce.json','handoff.json','LICENSE','font-license.txt']){
  const response=await p.request.get(route+file)
  result.assets[file]=[response.status(),(await response.body()).length]
  assert.equal(response.status(),200)
 }
 await p.locator('#replay summary').tap()
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await p.context().setOffline(true)
 const download=p.waitForEvent('download')
 await p.locator('a[href="handoff.json"]').tap()
 const file=await download
 await file.saveAs('evidence/fixture-saved.json')
 const parsed=JSON.parse(fs.readFileSync('evidence/fixture-saved.json'))
 assert.deepEqual(parsed,require('./trial2-handoff.json'))
 const select=p.waitForEvent('filechooser')
 await p.locator('#open').tap()
 await (await select).setFiles('evidence/fixture-saved.json')
 await p.getByText('Match point',{exact:true}).waitFor()
 result.state=await p.locator('#readout').textContent()
 await p.locator('#undo').tap()
 result.rewind=await p.locator('#readout').textContent()
 assert.ok(result.rewind.includes('Deuce'))
 result.passed=true
}catch(e){result.error=e.stack;process.exitCode=1}
finally{await browser.close();fs.writeFileSync('evidence/route.json',JSON.stringify(result,null,2));console.log(result)}
})()
