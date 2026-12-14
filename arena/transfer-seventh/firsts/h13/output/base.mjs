import {chromium} from 'playwright'
import {createServer} from 'node:http'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const content={html:'text/html',css:'text/css',json:'application/json',js:'text/javascript',svg:'image/svg+xml',ttf:'font/ttf'}
const prefix='/workspace/standalone/'
export const original=JSON.parse(fs.readFileSync('input/ledger.json','utf8'))
export async function run(fn){
 const server=createServer((req,res)=>{
  const name=req.url.slice(prefix.length)||'index.html'
  if(!req.url.startsWith(prefix)||name.includes('/')||!fs.existsSync('site/'+name))return res.writeHead(404).end()
  res.writeHead(200,{'content-type':content[name.split('.').at(-1)]})
  res.end(fs.readFileSync('site/'+name))
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const host='http://127.0.0.1:'+server.address().port
 const browser=await chromium.launch({args:['--disable-gpu']})
 const errors=[]
 async function fresh(width){
  const mobile=width<800
  const height=({1440:900,390:640,320:480,1024:600})[width]
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,locale:'en-US',isMobile:mobile,hasTouch:mobile,acceptDownloads:true})
  await context.route('**/*',route=>{
    const url=route.request().url()
    if(url.startsWith(host+'/')||url.startsWith('blob:'))return route.continue()
    errors.push(url)
    return route.abort()
  })
  const p=await context.newPage()
  p.on('pageerror',e=>{console.log(e);errors.push(e.message)})
  p.setDefaultTimeout(3500)
  await p.goto(host+prefix)
  await p.waitForSelector('.row')
  await p.evaluate(()=>document.fonts.ready)
  const real=await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.language,navigator.maxTouchPoints])
  console.log('Actual viewport',real)
  assert.deepEqual(real.slice(0,4),[width,height,1,'en-US'])
  return p
 }
 try {await fn(fresh);assert.deepEqual(errors,[]);console.log('No external requests or page errors.')}finally{await browser.close(); server.closeAllConnections();server.close()}
}
export const shot=(p,tag)=>p.screenshot({path:'output/'+p.viewportSize().width+'-'+tag+'.png'})
export async function keyTo(p,selector,reverse=false){
 for(let i=0;i<35;i++){
  if(await p.evaluate(s=>document.activeElement.matches(s),selector)) return
  await p.keyboard.press(reverse?'Shift+Tab':'Tab')
 }
 throw Error('Could not reach '+selector+' from '+await focus(p))
}
export const focus=p=>p.evaluate(()=>document.activeElement.id||document.activeElement.dataset.id||document.activeElement.outerHTML.slice(0,80))
export async function activate(p,selector){
 if(p.viewportSize().width>=820){ await keyTo(p,selector); await p.keyboard.press('Enter') }
 else {
  const loc=p.locator(selector)
  const box=await loc.boundingBox()
  if(!box)throw Error('Not visible '+selector)
  const x=box.x+box.width/2,y=box.y+box.height/2
  if(!await loc.evaluate((el,{x,y})=>el.contains(document.elementFromPoint(x,y)),{x,y}))throw Error('Occluded '+selector+' at '+x+','+y)
  await p.touchscreen.tap(x,y)
 }
}
export async function type(p,selector,value){
 if(p.viewportSize().width<820)await activate(p,selector)
 else await keyTo(p,selector)
 await p.keyboard.press('Control+a')
 if(!value)await p.keyboard.press('Backspace')
 else await p.keyboard.type(value)
}
export const rec=id=>'[data-id="'+id+'"]'
export async function select(p,pay,inv){
 await activate(p,rec(pay)); await activate(p,rec(inv))
}
export const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(localStorage.key(0))))
export async function swipe(p,selector){
 const session=await p.context().newCDPSession(p)
 const box=await p.locator(selector).boundingBox()
 const x=Math.round(box.x+box.width/2)
 const dispatch=(type,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x,y:Math.round(y)}]:[]})
 const start=box.y+box.height-12
 await dispatch('touchStart',start)
 for(let i=1;i<=8;i++){await dispatch('touchMove',start-(box.height-24)*i/8);await p.waitForTimeout(20)}
 await dispatch('touchEnd');await p.waitForTimeout(320)
 await session.detach()
}

