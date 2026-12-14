const fs = require('node:fs'),path = require('node:path'),{chromium}=require('playwright')
const root=path.resolve(__dirname,'../..'), names=['Y34','Y28','Y22','Y14'],sizes=[[1440,900],[390,640],[320,480]],base='http://localhost:8731/', dot=fs.readFileSync(root+'/visual-inputs/graph-review.dot','utf8'), E='Draft, "北場"\n先核對兩條回路',W='West review; separate record.'
function save(file,obj){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(obj,null,2)+'\n')}
async function make(browser,a,[width,height],dir,log,url=base) {
 const mobile=width<500, product=path.join(root,a)
 const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,locale:'en-US',serviceWorkers:'block',acceptDownloads:true,permissions:['clipboard-read','clipboard-write']})
 await ctx.route('**/*', async route=>{
  let u=new URL(route.request().url())
  if(u.origin!==new URL(base).origin){log.blocked.push(u.href);return route.abort('blockedbyclient')}
  const file=path.resolve(product,'.'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':''))
  if(file.startsWith(product+'/')&&fs.existsSync(file)&&fs.statSync(file).isFile())return route.fulfill({path:file})
  log.missing.push(u.pathname);return route.fulfill({status:404,body:'Not found'})
 })
 const p=await ctx.newPage();p.setDefaultTimeout(2350);p.on('pageerror',e=>log.errors.push(e.message));p.on('console',m=>{if(m.type()=='error')log.errors.push(m.text())})
 await p.goto(url,{timeout:10000,waitUntil:'load'})
 const wait=(ms=250)=>p.waitForTimeout(ms)
 await p.locator('g.node').first().waitFor({state:'visible',timeout:9000}).catch(e=>log.errors.push(e.message))
 await wait()
 const vp=()=>p.evaluate(()=>({innerWidth,innerHeight,dpr:devicePixelRatio,scale:visualViewport.scale,visualWidth:visualViewport.width,visualHeight:visualViewport.height,lang:navigator.language,touch:navigator.maxTouchPoints}))
 const shot=async(name)=>{await wait(100);await p.screenshot({path:dir+'/'+name+'.png'})}
 const l=s=>typeof s=='string'?p.locator(s):s
 const click=async(s,options={})=>{let el=l(s);if(mobile)await el.tap(options);else await el.click(options)}
 const controls=()=>p.evaluate(()=>[...document.querySelectorAll('button,a,textarea,input,select,[role="button"],.ace_editor,[role="menuitem"]')].filter(n=>n.getClientRects().length).map(n=>[n.tagName,n.id||n.className.baseVal||n.className,n.getAttribute('aria-label')||n.title,n.tagName=='SELECT'?[...n.options].map(o=>o.value).join('|'):n.innerText?.trim().slice(0,50)].filter(Boolean).join(' ')))
 const node=id=>p.locator('g.node').filter({has:p.locator('title').filter({hasText:new RegExp('^'+id+'$')})})
 return {ctx,p,click,shot,vp,wait,mobile,controls,node,l}
}
const logInit=()=>({errors:[],missing:[],blocked:[]})
const launch=()=>chromium.launch({headless:true,args:['--disable-gpu']})
module.exports={fs,path,root,names,sizes,base,dot,E,W,save,make,logInit,launch}
