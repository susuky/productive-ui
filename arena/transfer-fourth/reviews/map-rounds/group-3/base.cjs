const fs = require('fs'), path = require('path'), { chromium } = require('playwright')
const dir = path.resolve(__dirname, '../..')
const entries = require('../../comparison.json').groups.find(r=>r.group===3).entries
const sizes = require('../../review.json').viewports
const wait = (p,t=380)=>p.waitForTimeout(t)
const input = path.join(dir,'original/samples/round.json')
const or = path.join(dir,'original/app/index.html')
const save=(s,x)=>fs.writeFileSync(s,JSON.stringify(x,null,2)+'\n')
async function start(fn){
 const b=await chromium.launch({headless:true,args:['--disable-gpu']})
 try { await fn(b) } finally { await b.close() }
}
async function open(b, a, [width,height], hooks={}){
 const t=width<500
 const ctx=await b.newContext({viewport:{width,height},isMobile:t,hasTouch:t,deviceScaleFactor:1,locale:'zh-TW',serviceWorkers:'block',acceptDownloads:true})
 await ctx.setOffline(true)
 const p=await ctx.newPage()
 p.setDefaultTimeout(2200)
 p.on('dialog',async d=>{hooks.onDialog?.(d.message());await d.accept()})
 if(hooks.setup)await hooks.setup(p)
 await p.goto('file://'+(a==='original'?or:path.join(dir,entries.find(e=>e.alias===a).entry)))
 await p.evaluate(()=>document.fonts.ready)
 await wait(p,550)
 return p
}
const aria = p=>p.locator('body').ariaSnapshot()
const shot=async (p,file)=>{await p.evaluate(()=>document.fonts.ready);await wait(p,400);await p.screenshot({path:file+'.png'})}
module.exports={fs, path, dir, entries,sizes, wait, input, save, start, open, aria, shot}
if(require.main===module)start(async b=>{
 let p=await open(b,'original',sizes[0])
 console.log('Original',await aria(p))
 await p.mouse.click(510,370);await wait(p);console.log(await aria(p));await shot(p,'baseline/xy')
 await p.getByText('+',{exact:true}).first().click().catch(()=>{});await wait(p)
 await p.keyboard.press('ArrowLeft'); await wait(p)
 await p.getByText('全館',{exact:true}).first().click().catch(()=>{}); await shot(p,'baseline/home')
 await p.context().close()
 for(let {alias:a} of entries){
  for(let size of sizes.slice(0,2)){
   let p=await open(b,a,size)
   console.log(a,size,await aria(p));await shot(p,'explore/'+a+'-'+size[0])
   await p.context().close()
  }
 }
})
