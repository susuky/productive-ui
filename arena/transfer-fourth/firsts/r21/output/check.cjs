const fs = require('node:fs')
const { chromium } = require('playwright')
module.exports= async function check(run,root='site') {
 const server = require('node:http').createServer((req,res)=>{
  const file=req.url.replace(/^\/venue\//,'').split('?')[0]||'index.html'
  if (!/^[a-zA-Z0-9_./-]+$/.test(file) ||file.includes('..')||!fs.existsSync(root+'/'+file)) return res.writeHead(404).end()
  const mime={html:'text/html',svg:'image/svg+xml',png:'image/png',js:'text/javascript',css:'text/css'}
  res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]})
  fs.createReadStream(root+'/'+file).pipe(res)
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 const url='http://127.0.0.1:'+server.address().port+'/venue/'
 const errors=[]
 try {
  browser=await chromium.launch({headless:true})
  async function open(width=1330,height=820,hasTouch=false) {
   const ctx=await browser.newContext({viewport:{width,height},hasTouch,isMobile:hasTouch,locale:'zh-TW',acceptDownloads:true})
   await ctx.route('**/*',route=>{if(route.request().url().startsWith(url))return route.continue()
    errors.push('Off origin '+route.request().url());return route.abort() })
   const page=await ctx.newPage()
   page.on('pageerror',e=>errors.push(e.stack))
   page.setDefaultTimeout(3500)
   await page.goto(url)
   return page
  }
  await run(open,url,browser)
 } catch(e) {console.error(e);process.exitCode=1}
 finally {if (errors.length) {console.error(errors);process.exitCode=1}
  if(browser)await browser.close()
  server.close()
 }
}
