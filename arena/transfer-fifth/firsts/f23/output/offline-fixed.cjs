const { chromium }=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
  const browser=await chromium.launch({
    executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
    args:['--no-sandbox','--disable-gpu'],headless:true
  })
  try {
    const p=await browser.newPage({offline:true,timezoneId:'Asia/Taipei',viewport:{width:390,height:810},hasTouch:true,isMobile:true})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',req=>assert(req.url().startsWith('file:')))
    p.setDefaultTimeout(2200)
    await p.goto(pathToFileURL('site/index.html').href)
    assert.equal(await p.locator('#entries tr').count(),7)
    await p.locator('#entries tr:nth-child(2) .edit').tap()
    await p.locator('#total').fill('8486.325')
    await p.locator('#note').fill('新讀數\nMeter check')
    await p.locator('#entry .primary').tap()
    await p.reload()
    assert.equal((await p.locator('#entries tr:nth-child(2) .interval').innerText()).replace(/\s+/g,' '),'7.905 kWh')
    assert.equal(await p.locator('#entries tr:nth-child(2) .notes').innerText(),'新讀數\nMeter check')
    const log=await p.evaluate(()=>JSON.parse(localStorage.getItem('meter-log-v1')))
    assert.equal(log.readings.length,10)
    assert.equal(log.readings.find(r=>r.id==='h-6').kWh,8486.325)
    assert.deepEqual(errors,[])
    console.log('PASS offline file URL, mobile tap editing, multiline Unicode note, new difference and original browser storage after reload')
  } finally { await browser.close() }
})()

