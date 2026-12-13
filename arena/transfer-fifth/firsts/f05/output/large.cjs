const run=require('./session.cjs')
const fs=require('node:fs')
const assert=require('node:assert/strict')
run(async(browser,site)=>{
 const {enlargeText,observeEnlargedText,restoreText}=await import('../guide/scripts/text-enlargement.mjs')
 for(const width of [320,390,1280]){
  const p=await browser.newPage({viewport:{width,height:width===320?568:width===390?740:860},hasTouch:width<500,isMobile:width<500})
  p.setDefaultTimeout(2400)
  const activate=async s=>p.locator(s)[width<500?'tap':'click']()
  for (const mode of ['root','fixed']) {
   await p.goto(site)
   await activate('[data-id="h-6"] button')
   const input=mode==='root'?2:{factor:2,includeRoot:false}
   const initial=await p.evaluate(enlargeText,input)
   await activate('#total')
   await p.fill('#total','8517.124')
   const focused=await p.evaluate(()=>[document.activeElement.id,getComputedStyle(document.getElementById('total')).fontSize,document.documentElement.scrollWidth,document.getElementById('editor').scrollWidth])
   await p.screenshot({path:'output/large-'+width+'-'+mode+'.jpg',quality:75})
   await activate('#entry .primary')
   const after=await p.evaluate(observeEnlargedText,'saved')
   await p.evaluate(restoreText)
   const current=await p.evaluate(enlargeText,input)
   fs.writeFileSync('output/enlarged-'+width+'-'+mode+'.json',JSON.stringify({initial,focused,after,current}))
   assert.equal(await p.locator('[data-id="h-6"] .quantity').innerText(),'38.704')
   assert.equal(await p.locator('[data-id="h-7"] .quantity').innerText(),'11.196')
   await p.evaluate(restoreText)
   await activate('#undo')
   assert.equal(await p.locator('[data-id="h-6"] .quantity').innerText(),'41.000')
   console.log('enlarged save and undo passed',mode,width,focused)
  }
  await p.close()
 }
})
