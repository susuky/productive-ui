const http = require('node:http')
const fs = require('node:fs')
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const sample = JSON.parse(fs.readFileSync('input/sample.json'))
module.exports = async (run, baseline = false) => {
  let old = baseline
  const outside = [], errors = []
  const server = http.createServer((req,res) => {
    const file=req.url.slice('/desk/'.length)
    const type={'index.html':'text/html','style.css':'text/css','app.js':'text/javascript','sample.js':'text/javascript'}[file]
    if(!type||!req.url.startsWith('/desk/')) return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store'})
    res.end(fs.readFileSync((old?'input/product/':'site/')+file))
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const origin = 'http://127.0.0.1:'+server.address().port
  const url = origin+'/desk/index.html'
  let browser
  const stats = async page=>page.evaluate(()=>({
    css:[innerWidth,innerHeight], visual:[visualViewport.width,visualViewport.height],
    scale:visualViewport.scale, dpr:devicePixelRatio, language:navigator.language, touch:navigator.maxTouchPoints,
    documentWidth:document.documentElement.scrollWidth,
    overflow:[...document.querySelectorAll('dialog[open],dialog[open] form,table')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.tagName)
  }))
  const make = async (width=1440,height=900)=>{
    const mobile = width < 500
    const ctx = await browser.newContext({isMobile:mobile,hasTouch:mobile,locale:'en-US',viewport:{width,height},deviceScaleFactor:1})
    await ctx.route('**/*',route=>{
      if(new URL(route.request().url()).origin===origin)return route.continue()
      outside.push(route.request().url())
      return route.abort()
    })
    ctx.on('page',p=>{p.setDefaultTimeout(2500);p.on('pageerror',e=>errors.push(String(e)))})
    const p=await ctx.newPage()
    await p.goto(url)
    console.log(new Date().toISOString(), 'loaded', width,height,await stats(p))
    return p
  }
  const read = p=>p.evaluate(()=>JSON.parse(localStorage.getItem('northbank:'+location.pathname)))
  try {
    browser=await chromium.launch({headless:true})
    console.log('Chromium',browser.version(),url)
    await run({make,assert,fs,sample,read,stats,url,setOld:v=>old=v})
    console.log('external requests',outside,'page errors',errors)
    assert.deepEqual(outside,[])
    assert.deepEqual(errors,[])
  } finally {
    if(browser) await browser.close()
    await new Promise(done=>server.close(done))
    console.log(new Date().toISOString(),'closed')
  }
}
