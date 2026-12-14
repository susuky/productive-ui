import http from 'node:http'
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
export const viewports = [[320,480],[390,640],[1440,900]]
export async function run(test,sizes=viewports) {
 const server = http.createServer(async (req,res)=>{
  try {
   let file = decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/test\/project\//,'')
   if(!file || file.endsWith('/'))file+='index.html'
   if(file.includes('..'))throw Error()
   const body = await readFile('site/'+file)
   res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.svg':'image/svg+xml','.png':'image/png'})[extname(file)] || 'application/octet-stream')
   res.end(body)
  }catch(error){res.writeHead(404).end()}
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const origin = 'http://127.0.0.1:'+server.address().port
 let browser
 try {
  browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--disable-gpu']})
  for(const [width,height] of sizes) {
   const mobile=width<600
   const context=await browser.newContext({locale:'en-US',viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',acceptDownloads:true})
   try{
    await context.route('**/*',route=>route.request().url().startsWith(origin+'/') || /^(blob|data):/.test(route.request().url()) ? route.continue():route.abort())
    const page=await context.newPage()
    page.setDefaultTimeout(3000)
    page.on('pageerror', e=>console.log('pageerror',e.message))
    await page.goto(origin+'/test/project/',{waitUntil:'domcontentloaded'})
    await page.waitForTimeout(420)
    const touch=async locator=>mobile ? locator.tap() : locator.click()
    const shot=async name=>{await page.waitForTimeout(140);await page.screenshot({path:'output/'+name+'-'+width+'.png'})}
    console.log('CSS viewport',await page.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,visualViewport.height]))
    await test({page,context,width,height,mobile,touch,shot,origin})
   }catch(e){console.log('Error at',width,e.stack);process.exitCode=1}
   finally{await context.close()}
  }
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve))}
}
