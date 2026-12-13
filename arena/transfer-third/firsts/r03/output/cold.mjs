import {chromium} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs'
import http from 'node:http'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const run='cold'
const path='output/'+run+'/'
fs.mkdirSync(path,{recursive:true})
const server=http.createServer((req,res)=>{
  const file=decodeURIComponent(req.url.split('?')[0].split('/').at(-1))||'index.html'
  const type={js:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',json:'application/json'}[file.split('.').at(-1)]
  if(!fs.existsSync('site/'+file)||!type){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',type+'; charset=utf-8')
  res.end(fs.readFileSync('site/'+file))
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const base='http://127.0.0.1:'+server.address().port+'/family/weekend/'

const url='http://127.0.0.1:'+server.address().port+'/cook/batch/index.html?weekend'
const profile=fs.mkdtempSync('output/cold/browser-')
const options={args:['--disable-gpu'],viewport:{width:320,height:568},isMobile:true,hasTouch:true}
const errors=[]
let ctx
try {
 ctx=await chromium.launchPersistentContext(profile,options)
 let p=ctx.pages()[0]
 p.setDefaultTimeout(4500)
 await p.goto(url)
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
 await p.locator('#workFile').setInputFiles('output/second/desktop.json')
 await p.waitForSelector('#servings')
 await p.tap('#more')
 assert.equal(await p.inputValue('#servings'),'4')
 const client=await ctx.newCDPSession(p)
 await client.send('Network.clearBrowserCache')
 await ctx.close()
 await new Promise(resolve=>server.close(resolve))
 console.log('Initial nested install, workspace import, edit to 4 servings, HTTP cache cleared. Browser and server closed.')
 ctx=await chromium.launchPersistentContext(profile,{...options,offline:true})
 p=ctx.pages()[0]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(4500)
 await p.goto(url)
 await p.waitForSelector('#servings')
 await p.screenshot({path:path+'relaunch.png'})
 assert.equal(await p.inputValue('#servings'),'4')
 assert.equal(await p.textContent('#title'),'香菇豆腐蛋花湯')
 const controls=await p.evaluate(()=>['#more','#less','#csv'].map(s=>{
   const b=document.querySelector(s),r=b.getBoundingClientRect()
   return [s,[3,r.width/2,r.width-3].every(x=>b.contains(document.elementFromPoint(r.left+x,r.top+r.height/2)))]
 }))
 assert(controls.every(c=>c[1]))
 await p.tap('#less',{position:{x:4,y:22}})
 assert.equal(await p.inputValue('#servings'),'3')
 const d=p.waitForEvent('download')
 await p.tap('#csv')
 await (await d).saveAs(path+'cold.csv')
 assert.equal(fs.readFileSync(path+'cold.csv','utf8'),fs.readFileSync('output/second/desktop.csv','utf8'))
 await p.reload()
 assert.equal(await p.inputValue('#servings'),'3')
 await p.goto(url.replace('index.html?weekend',''))
 assert.equal(await p.inputValue('#servings'),'3')
 assert.equal((await p.locator('#shopping li').count()),12)
 assert.deepEqual(errors,[])
 console.log('Offline process restart restored the right recipe; both edges and centers of +, - and CSV hit; left-edge tap reduced 4 to 3. CSV identical to the desktop file. Reload and directory URL both show 3 servings and 12 items.')
}finally {
 if(ctx)await ctx.close()
 if(server.listening)server.close()
 fs.rmSync(profile,{recursive:true,force:true})
}

