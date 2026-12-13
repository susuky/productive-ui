const http = require('node:http')
const fs = require('node:fs')
const {chromium} = require('playwright')
const assert = require('node:assert/strict')

const samplePath = 'input/samples/evening-shift.json'
const sample = JSON.parse(fs.readFileSync(samplePath, 'utf8'))
const urlPath = '/hotel/shift/new/index.html'
const legacyPath = '/hotel/shift/original/index.html'

async function run(test) {
  const server = http.createServer((req,res)=>{
    const asset = req.url.match(/^\/hotel\/shift\/(new|original)\/(index\.html|ledger\.js|style\.css|)$/)
    if (!asset) {res.writeHead(404).end();return}
    const dir = asset[1]==='new'?'site':'input'
    const name = asset[2]||'index.html'
    res.writeHead(200, {'Content-Type':({'css':'text/css','html':'text/html','js':'text/javascript'})[name.split('.').pop()]+'; charset=utf-8'})
    fs.createReadStream(dir+'/'+name).pipe(res)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const baseURL = 'http://127.0.0.1:'+server.address().port
  let browser
  try {
    browser = await chromium.launch({
      executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
      headless:true,args:['--disable-gpu']
    })
    const errors = []
    const pageFor = async (width, height, legacy=false) => {
      const page = await browser.newPage({baseURL,viewport:{width,height},hasTouch:width<880,isMobile:width<880,acceptDownloads:true})
      page.setDefaultTimeout(4000)
      page.on('pageerror',err=>{errors.push(err.message);console.error(err)})
      page.on('request', request=>{if (!request.url().startsWith(baseURL)) errors.push(request.url())})
      await page.goto(legacy?legacyPath:urlPath)
      return page
    }
    await test(pageFor)
    assert.deepEqual(errors, [])
    console.log('No page errors or external requests')
  } catch(e) {
    for (const [i,context] of (browser?.contexts()||[]).entries())
      for(const page of context.pages()) await page.screenshot({path:'output/failure-'+Date.now()+'-'+i+'.png'}).catch(()=>{})
    throw e
  } finally {
    await browser?.close()
    server.close()
  }
}

async function load(page, file = samplePath) {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('#open')])
  await chooser.setFiles(file)
  await page.waitForFunction(()=>document.querySelector('#message').textContent.includes('已匯入'))
}
const shot = (page,name) => page.screenshot({path:'output/'+name+'.png'})
const state = page => page.evaluate(()=>JSON.parse(localStorage.getItem('room-ledger/v1')))
module.exports = {run,assert,load,shot,state,sample,samplePath,urlPath,legacyPath}
