const { chromium } = require('playwright')
const fs = require('node:fs'), path = require('node:path')
const base = path.resolve(__dirname,'../..'), dest = path.resolve(__dirname, process.env.EVIDENCE || '.')
const aliases = ['Y27','Y26','Y16','Y06'], sizes = [[1440,900],[390,640],[320,480]]
const wait = ms => new Promise(resolve=>setTimeout(resolve,ms))
const write = (file,payload)=>{ fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,typeof payload==='string'?payload:JSON.stringify(payload,null,2)+'\n') }
const origin = 'http://product.test'
async function session(browser,alias,size,out,log,sessionName='sender'){
 const [width,height] = size, mobile=width<500
 const context = await browser.newContext({viewport:{width,height},locale:'en-US',deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,serviceWorkers:'block',acceptDownloads:true})
 const home = path.resolve(base,alias)
 const record = (type,details={})=>{log.push({time:new Date().toISOString(),session:sessionName,type,...details});write(path.join(out,'actions.json'),log)}
 await context.route('**/*',async route=>{
  const url=new URL(route.request().url())
  if(url.origin!==origin){record('outside-blocked',{url:String(url)});return route.abort()}
  const file=path.resolve(home,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)))
  if(!file.startsWith(home+path.sep)||!fs.existsSync(file)){record('missing-file',{url:String(url)});return route.fulfill({status:404,body:''})}
  return route.fulfill({path:file})
 })
 const page = await context.newPage()
 page.setDefaultTimeout(2400)
 page.on('pageerror',err=>record('browserError',{message:String(err),stack:err.stack}))
 page.on('console',msg=>{if(msg.type()==='error')record('console-error',{message:msg.text()})})
 page.on('dialog',async d=>{record('native-dialog',{message:d.message()});await d.accept()})
 const viewport = ()=>page.evaluate(()=>({innerWidth,innerHeight,devicePixelRatio,visualViewport:{width:visualViewport.width,height:visualViewport.height,scale:visualViewport.scale},scrollWidth:document.documentElement.scrollWidth,scrollY}))
 const controls = ()=>page.locator('button,input,select,textarea,summary,[role=tab],[role=button],a[download]').evaluateAll(els=>els.map(el=>[el.tagName,el.id,el.className,el.getAttribute('data-act')||el.getAttribute('data-action'),el.getAttribute('aria-label'),el.innerText?.trim().replace(/\s+/g,' ').slice(0,100),el.value,!!el.getClientRects().length].map(x=>x||'').join('|')).filter(t=>!t.match(/S0\d\d/)||t.match(/S00[137]|S011/)||t.includes('S007')||t.includes('S001')||t.includes('S003')||t.includes('S011')))
 const snap = async name=>{
  await wait(300)
  const obs = await viewport()
  const info = await page.evaluate(()=>({text:document.body.innerText,focus:document.activeElement?.outerHTML?.slice(0,280),dialog:[...document.querySelectorAll('dialog[open],[role=dialog]')].filter(e=>e.getClientRects().length).map(e=>({text:e.innerText,rect:e.getBoundingClientRect().toJSON(),opacity:getComputedStyle(e).opacity})),inputs:[...document.querySelectorAll('input,textarea')].filter(e=>e.getClientRects().length).map(e=>({value:e.value,tag:e.outerHTML.slice(0,250)}))}))
  const file=path.join(out,name)
  write(file+'.json',{viewport:obs,...info})
  await page.screenshot({path:file+'.png'})
  record('screenshot',{name,viewport:obs})
 }
 const act=async(loc,label)=>{record(mobile?'tap':'click',{label:label||String(loc)});if(mobile)await loc.tap();else await loc.click();await wait(130)}
 const key=async k=>{record('key',{key:k});await page.keyboard.press(k);await wait(80)}
 const loc=s=>page.locator(s)
 const button=(name)=>page.getByRole('button',{name,exact:typeof name==='string'})
 const text=t=>page.getByText(t,{exact:true})
 const upload=async (loc,file)=>{record('upload',{target:String(loc),file:path.relative(dest,file)});await loc.setInputFiles(file);await wait(300)}
 const download=async (loc,name)=>{const [dl]=await Promise.all([page.waitForEvent('download',{timeout:4200}),act(loc)]);const file=path.join(out,name||dl.suggestedFilename());await dl.saveAs(file);record('download',{suggested:dl.suggestedFilename(),file:path.relative(dest,file),bytes:fs.statSync(file).size});return file}
 await page.goto(origin+'/')
 await wait(320)
 record('open',{alias,configured:size,viewport:await viewport(),mobile})
 return {context,page,record,viewport,controls,snap,act,key,loc,button,text,upload,download,mobile,out,alias,size}
}
module.exports={chromium,base,dest,aliases,sizes,wait,write,fs,path,session}

