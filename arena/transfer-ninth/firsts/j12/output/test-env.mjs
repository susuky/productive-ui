import { chromium } from 'playwright'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const appPath = '/my/tools/asciiflow/'
const mime = {html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2',png:'image/png',svg:'image/svg+xml'}
export const api=fs.readFileSync('../input/inputs/api.txt','utf8')
const audit=fs.readFileSync('../guide/scripts/shoot.mjs','utf8')
export async function report(page){
  const fn=audit.slice(audit.indexOf('function lintPage()'),audit.indexOf('async function lint()'))
  const result=await page.evaluate('('+fn.trim()+')()')
  console.log('oil-ui lint',JSON.stringify(result))
}
export async function test(run,base=false){
  const root=path.resolve(base?'../input/inputs/asciiflow-original-site':'../site')
  const server=http.createServer((req,res)=>{
    let url=req.url.split('?')[0]
    const target=url.startsWith(appPath)?path.resolve(root,url.slice(appPath.length)||'index.html'):url==='/artifact.svg'?path.resolve('artifact.svg'):null
    if(!target || !(target.startsWith(root+'/') || target===path.resolve('artifact.svg')) || !fs.existsSync(target))return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':mime[target.split('.').at(-1)]||'application/octet-stream'})
    fs.createReadStream(target).pipe(res)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const origin='http://127.0.0.1:'+server.address().port
  let browser
  try {
    browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
    console.log('Chromium',browser.version(),new Date().toISOString())
    for(const [width,height] of [[1440,900],[390,640],[320,480]]){
      const phone=width<600
      const context=await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:phone,hasTouch:phone,serviceWorkers:'block',permissions:['clipboard-read','clipboard-write'],acceptDownloads:true})
      const issues=[]
      await context.route('**/*',route=>{
        if(new URL(route.request().url()).origin===origin)return route.continue()
        issues.push(route.request().url());return route.abort()
      })
      const page=await context.newPage()
      page.setDefaultTimeout(4500)
      page.on('pageerror',e=>issues.push(e.message))
      page.on('console',m=>{if(m.type()==='error')issues.push(m.text())})
      const act=loc=>phone?loc.tap():loc.click()
      const drag=async(x,y,x2,y2)=>{
        let session
        if(phone)session=await context.newCDPSession(page)
        const touch=(type,dx,dy)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:dx,y:dy}]})
        if(phone)await touch('touchStart',x,y)
        else {await page.mouse.move(x,y);await page.mouse.down()}
        for(let i=1;i<=7;i++){const a=x+(x2-x)*i/7,b=y+(y2-y)*i/7;if(phone) await touch('touchMove',a,b); else await page.mouse.move(a,b)}
        if(phone){await touch('touchEnd');await session.detach()}else await page.mouse.up()
      }
      const committed=()=>page.evaluate(()=>window.__asciiflow__.getCommittedText())
      try{
        await page.goto(origin+appPath)
        await page.locator('#ascii-canvas').waitFor()
        await page.locator('#logo-interstitial').waitFor({state:'hidden'})
        console.log('Viewport',await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,document.documentElement.scrollHeight,devicePixelRatio,window.__asciiflow__.getCellSize()]))
        await run({page,context,origin,width,height,phone,act,drag,committed})
        assert.deepEqual(issues,[])
      }catch(error){
        console.error(width,issues,error)
        await page.screenshot({path:'issue-'+width+'-'+Date.now()+'.png'})
        process.exitCode=1
      }finally{await context.close()}
    }
  }finally{await browser?.close();server.close()}
}
