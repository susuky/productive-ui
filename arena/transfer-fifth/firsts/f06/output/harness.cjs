const {chromium} = require('playwright')
const {spawn} = require('node:child_process')
const path = require('node:path')
const http = require('node:http')
const fs = require('node:fs')
const types={js:'application/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',png:'image/png',gif:'image/gif',jpg:'image/jpeg',json:'application/json'}
const root = path.resolve(__dirname,'../app/dist/editor')
async function run(work) {
  let browser
  const server = http.createServer((req,res)=>{
    const name=path.join(root,new URL(req.url,'http://localhost').pathname)
    if(!name.startsWith(root+'/')||!fs.existsSync(name)||!fs.statSync(name).isFile()){res.writeHead(404);return res.end()}
    res.setHeader('Content-Type',types[name.split('.').pop()]||'application/octet-stream')
    fs.createReadStream(name).pipe(res)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  try {
    browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
    const url='http://127.0.0.1:'+server.address().port+'/index.html'
    const open=async(width,height)=>{
      const phone=width<700
      const page=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone,acceptDownloads:true})
      page.setDefaultTimeout(3800)
      page.on('pageerror',e=>console.log('ERROR',e.message))
      page.on('console',m=>{if(m.type()==='error')console.log('error',m.text().slice(0,240))})
      page.on('dialog',d=>d.accept())
      await page.addInitScript(()=>{delete window.showOpenFilePicker;delete window.showSaveFilePicker;delete window.showDirectoryPicker})
      await page.goto(url)
      await page.locator('#palette').waitFor({state:'attached'})
      await page.waitForTimeout(500)
      if(await page.locator("#storage_ok").isVisible()) await page.locator("#storage_ok").click()
      page.action=selector=>phone?page.locator(selector).tap():page.locator(selector).click()
      page.shot=async tag=>{await page.waitForTimeout(150);await page.screenshot({path:path.join(__dirname,width+'-'+tag+'.png')})}
      page.load=async(filename='../input/samples/harbor.svg')=>{
        await page.action('#main_button')
        const chooser=page.waitForEvent('filechooser')
        await page.action('#tool_open')
        await (await chooser).setFiles(path.resolve(__dirname,filename))
        await page.locator('#mainsail').waitFor()
        await page.waitForTimeout(250)
      }
      return page
    }
    await work(open,browser)
  } finally {if(browser)await browser.close();server.close()}
}
module.exports = run
if(require.main===module)run(async open=>{
  for(const [w,h] of [[320,480],[390,640],[1320,820]]){
    const page=await open(w,h)
    await page.shot('before')
    await page.load()
    await page.shot('before-open')
    await page.action('#mainsail')
    await page.shot('before-select')
    console.log(w, await page.evaluate(()=>({sel:window.svgEditor?.svgCanvas?.getSelectedElements().map(x=>x?.id),work:document.querySelector('#workarea').getBoundingClientRect()})))
  }
})
