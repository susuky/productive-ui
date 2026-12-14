
const {chromium}=require('playwright')
const {createServer}=require('node:http')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const path=require('node:path')
const initial=JSON.parse(fs.readFileSync('input/ledger.json','utf8'))
const route='/work/march/'
const mime={html:'text/html',js:'text/javascript',json:'application/json',css:'text/css'}
const server=createServer((req,res)=>{
  const name=req.url.split('?')[0].slice(route.length)||'index.html'
  if(!req.url.startsWith(route)||!['index.html','ledger.js','app.js','app.css','ledger.json'].includes(name)){
    res.writeHead(404)
    res.end()
    return
  }
  res.setHeader('Content-Type',mime[name.split('.').pop()]+';charset=utf-8')
  res.end(fs.readFileSync('site/'+name))
})
const issues=[]
const run=async(fn)=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const origin='http://127.0.0.1:'+server.address().port
  const browser=await chromium.launch({headless:true,args:['--disable-gpu']})
  console.log('Chromium',browser.version())
  async function open(width,height){
    const phone=width<900
    const context=await browser.newContext({locale:'en-US',viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:1,acceptDownloads:true})
    await context.route('**/*',async route=>{
      const url=route.request().url()
      if(!url.startsWith(origin+'/')){
        issues.push('external request '+url)
        await route.abort()
      } else await route.continue()
    })
    const p=await context.newPage()
    p.on('pageerror',err=>{issues.push(String(err));console.log('PAGE ERROR',err)})
    p.on('console',msg=>{if(msg.type()==='error')issues.push(msg.text())})
    p.setDefaultTimeout(3500)
    await p.goto(origin+route)
    await p.locator('.entry').first().waitFor()
    const screen=await p.evaluate(()=>({width:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth,deviceScale:devicePixelRatio,lang:navigator.language,touch:navigator.maxTouchPoints}))
    console.log('actual viewport',screen)
    assert.equal(screen.width,width)
    assert.equal(screen.height,height)
    assert.equal(screen.documentWidth,width)
    if(phone)assert.ok(screen.touch)
    return p
  }
  try{await fn(open); assert.deepEqual(issues,[]);console.log('PASS, no page errors or outside requests.')}
  catch(e){console.error('FAILED',e);process.exitCode=1}
  finally{await browser.close();server.close()}
}
const shot=async(p,name)=>{
  await p.waitForTimeout(220)
  await p.screenshot({path:'output/'+name+'.png'})
  const clipped=await p.evaluate(()=>[...document.querySelectorAll('button, .record,.figures,.name,.description,.filters,.titlebar, .meta,.counter, .endpoint, .allocation, dialog[open]')].filter(e=>e.offsetWidth && e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.innerText,e.clientWidth,e.scrollWidth]))
  if(clipped.length)console.log('Horizontal overflow',name,clipped)
}
module.exports={initial,run,shot,fs,assert}

