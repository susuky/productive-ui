const playwright = require('/home/nvidia/ping/productive-ui/node_modules/playwright')
const fs = require('node:fs')
const {createServer} = require('node:http')
module.exports = async function run(test, dir='site'){
  const server = createServer((req,res)=>{
    const url = new URL(req.url,'http://127.0.0.1')
    const file = url.pathname.slice('/example/subdir/'.length) || 'index.html'
    if(!url.pathname.startsWith('/example/subdir/') || file.includes('..')) {res.writeHead(404).end();return}
    const body=fs.readFileSync(dir+'/'+file)
    const ct={js:'text/javascript',html:'text/html',json:'application/json',svg:'image/svg+xml',css:'text/css'}[file.split('.').pop()]
    res.writeHead(200,{'Content-Type':ct+'; charset=utf-8'}).end(body)
  })
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const url='http://127.0.0.1:'+server.address().port+'/example/subdir/'
  let browser
  try{
    browser=await playwright.chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
    const open=async(width=1280,height=800,mobile=false)=>{
      const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,acceptDownloads:true})
      page.setDefaultTimeout(3000)
      page.on('pageerror',e=>console.error('PAGE',e.message))
      page.on('console',msg=>{if(msg.type()==='error')console.error('CONSOLE', msg.text())})
      await page.goto(url)
      return page
    }
    await test(open,browser,url)
  }finally{await browser?.close();server.close()}
}
