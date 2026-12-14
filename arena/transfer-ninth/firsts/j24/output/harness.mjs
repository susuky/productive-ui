import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,resolve} from 'node:path'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
export const api = await readFile('src/api.txt','utf8')
export const sizes = [[1440,900],[390,640],[320,480]]
export async function session(test){
 const server = createServer(async(req,res)=>{
  const p = new URL(req.url,'http://127.0.0.1').pathname.replace(/^\/draw\//,'/').replace(/\/$/,'/index.html')
  const suffix = extname(p)
  const file=resolve('../site','.'+p)
  if(!file.startsWith(resolve('../site')+'/')) return res.writeHead(403).end()
  try {
   const data = await readFile(file)
   res.writeHead(200,{'Content-Type':({'.js':'application/javascript','.css':'text/css','.html':'text/html; charset=utf-8','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml'})[suffix]||'application/octet-stream'})
   res.end(data)
  }catch{res.writeHead(404).end()}
 })
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 const origin = 'http://127.0.0.1:'+server.address().port
 const browser = await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
 const open = async([width,height],dark=false)=>{
  const phone = width<500
  const context=await browser.newContext({viewport:{width,height},isMobile:phone,hasTouch:phone,locale:'en-US',deviceScaleFactor:1,serviceWorkers:'block',colorScheme:dark?'dark':'light',permissions:['clipboard-read','clipboard-write']})
  const page=await context.newPage()
  page.setDefaultTimeout(3500)
  const errors=[]
  await context.route('**/*',route=>{const url=new URL(route.request().url());if(url.origin===origin || ['data:','blob:'].includes(url.protocol))return route.continue();errors.push(url.href);return route.abort()})
  page.on('pageerror',e=>{errors.push(e.message); console.error(e.stack)})
  await page.goto(origin+'/draw/')
  await page.waitForSelector('canvas')
  await page.waitForSelector('#logo-interstitial',{state:'hidden',timeout:6500})
  console.log('requested',width,height,'actual',await page.evaluate(()=>[innerWidth,innerHeight,visualViewport.width,visualViewport.height,document.documentElement.scrollWidth,window.__asciiflow__.getCellSize()]))
  const id=name=>page.getByTestId(name)
  const action=async locator=>phone?locator.tap():locator.click()
  const go=async name=>action(id(name))
  const shot=async name=>page.screenshot({path:name+'-'+width+'.png'})
  const text=async()=>page.evaluate(()=>__asciiflow__.getCommittedText())
  const paste=async value=>{await page.evaluate(v=>navigator.clipboard.writeText(v),value);await page.keyboard.press('Control+v')}
  return {page,context,action,id,go,shot,paste,text,width,height,phone,errors,origin}
 }
 try{await test(open,browser)}finally{await browser.close();server.closeAllConnections();server.close()}
}
