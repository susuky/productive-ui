import {chromium} from 'playwright'
import {createServer} from 'node:http'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
const run=fileURLToPath(new URL('../',import.meta.url))
process.chdir(run)
export const source=JSON.parse(fs.readFileSync('input/show.json'))
export const widths={320:480,390:640,1440:900}
const server=createServer((req,res)=>{
  const path='site/'+(req.url.slice('/rehearsal/'.length)||'index.html')
  if(!fs.existsSync(path)) return res.writeHead(404).end()
  const mime={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json'}[path.split('.').pop()]
  res.writeHead(200,{'Content-Type':mime+'; charset=utf-8'})
  res.end(fs.readFileSync(path))
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
export const url='http://127.0.0.1:'+server.address().port+'/rehearsal/'
export const browser=await chromium.launch({headless:true,args:['--disable-gpu']})
export const errors=[]
export async function open(w){
  const mobile=w!==1440
  const ctx=await browser.newContext({viewport:{width:w,height:widths[w]},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'en-US',acceptDownloads:true})
  await ctx.route('**/*',r=>{
    if(r.request().url().startsWith(url))return r.continue()
    errors.push('Outside: '+r.request().url())
    return r.abort()
  })
  return reopen(ctx,w)
}
export async function reopen(ctx,w){
  const page=await ctx.newPage()
  page.setDefaultTimeout(3500)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await page.waitForSelector('#standby h2')
  const actual=await page.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,document.documentElement.scrollWidth,navigator.language,navigator.maxTouchPoints])
  console.log(w,'viewport',actual)
  assert.deepEqual(actual.slice(0,5),[w,widths[w],1,w,'en-US'])
  return page
}
export async function done(){
  await browser.close()
  server.close()
  assert.deepEqual(errors,[])
}
export async function snap(p,id){await p.screenshot({path:'output/'+id+'.png'})}

