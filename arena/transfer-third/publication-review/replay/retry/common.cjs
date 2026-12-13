'use strict'
const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const root = path.resolve("/home/nvidia/ping/productive-ui/arena/transfer-third")
const mapping = JSON.parse(fs.readFileSync(path.join(root,'identity-reveal.json')))
const file = (...parts)=>path.join(__dirname,...parts)
const id = a=>mapping.find(i=>i.alias===a)
const output = (key,data)=>fs.writeFileSync(file(key+'.json'),JSON.stringify(data,null,2)+'\n')
const shot = (p,key)=>p.screenshot({path:file(key+'.png')})
const wait = (p,n=170)=>p.waitForTimeout(n)
const btn = (p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
async function open(browser,a,width=320,height=480) {
 const c=await browser.newContext({viewport:{width,height},locale:'zh-TW',isMobile:true,hasTouch:true,offline:true,acceptDownloads:true})
 const p=await c.newPage()
 p.setDefaultTimeout(2400)
 p.on('dialog',d=>d.accept())
 await p.addInitScript(()=>{
   const desc = e=>!e ? null : [e.tagName,e.id,e.getAttribute('class'),e.getAttribute('aria-label')].filter(Boolean).join(' ')
   const events=[]
   window.readLog = ()=>events.slice()
   for (const type of ['click','focusin','input','focusout']) document.addEventListener(type,e=>{
     const target = e.target.closest('button,a,[contenteditable],textarea,input') || e.target
     events.push([type,desc(target),desc(document.activeElement)])
   },true)
 })
 await p.goto(pathToFileURL(path.join(root,'firsts',id(a).id,'site','index.html')).href)
 await p.evaluate(()=>document.fonts.ready); await wait(p,250)
 return p
}
async function choose(p,ctl,filename) {
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),ctl.tap()])
 await fc.setFiles(filename);await wait(p,450)
}
async function center(p,el) {
 const hit=await el.evaluate(e=>{
   const {x,y,width,height}=e.getBoundingClientRect()
   const cx=Math.round(x+width/2),cy=Math.round(y+height/2)
   const h=document.elementFromPoint(cx,cy)
   const t=h?.closest('button,a,[contenteditable],textarea,input')||h
   return {x:cx,y:cy,box:[x,y,width,height],inside:!!h&&e.contains(h),hit:[t?.tagName,t?.id,t?.getAttribute('class'),t?.getAttribute('aria-label'),t?.textContent?.trim().slice(0,45)].filter(Boolean).join(' ')}
 })
 if(hit.x<0||hit.y<0||hit.x>=p.viewportSize().width||hit.y>=p.viewportSize().height)throw Error('offscreen '+JSON.stringify(hit))
 await p.touchscreen.tap(hit.x,hit.y)
 await wait(p,220)
 return hit
}
async function series(tag,runs,action,short) {
 const browser=await chromium.launch({args:['--disable-gpu']})
 const logged=[]
 try{
  for(const item of runs){
   const [a,variant,width=320,height=480]=item
   const key=[tag,a,variant,width+'x'+height].join('-')
   const p=await open(browser,a,width,height)
   const r={key,run:id(a).id,variant,viewport:[width,height],alias:a,condition:id(a).condition}
   try{await action(p,r,key); console.log(key,short(r))}
   catch(e){r.error=String(e.stack);console.log(key,r.error.slice(0,420));await shot(p,key+'-stopped');r.onScreen=(await p.locator('body').ariaSnapshot()).slice(-1800);process.exitCode=1}
   finally{r.events=await p.evaluate(()=>window.readLog());await p.context().close();logged.push(r);output(tag,logged)}
  }
 }finally{await browser.close()}
}
module.exports={file,id,output,shot,wait,btn,open,choose,center,series,root,fs,path}
