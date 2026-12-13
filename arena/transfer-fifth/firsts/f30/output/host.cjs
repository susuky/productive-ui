const {chromium} = require('../app/node_modules/playwright')
const {spawn} = require('node:child_process')
async function run(fn) {
  const server = spawn('python3', ['-u','-m','http.server','0','--bind','127.0.0.1','--directory','app/dist/editor'],{stdio:['ignore','pipe','ignore']})
  let browser
  try {
    const port = await new Promise(resolve => server.stdout.once('data', buf=>resolve(buf.toString().match(/port (\d+)/)[1])))
    browser = await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
    await fn(async(width,height)=>{
      const touch = width<600
      const p = await browser.newPage({viewport: {width,height},hasTouch:touch,isMobile:touch,acceptDownloads:true})
      p.setDefaultTimeout(4400)
      p.on('pageerror', e=>console.error('page error',e.message))
      p.on('console',msg=>{if(msg.type()==='error')console.error('console',msg.text().slice(0,200))})
      await p.addInitScript(()=>{delete window.showOpenFilePicker;delete window.showSaveFilePicker})
      await p.goto('http://127.0.0.1:'+port+'/index.html')
      await p.waitForSelector('#tool_open',{state:'attached'})
      await p.waitForTimeout(240)
      return p
    })
  } finally { await browser?.close(); server.kill() }
}
module.exports = run
