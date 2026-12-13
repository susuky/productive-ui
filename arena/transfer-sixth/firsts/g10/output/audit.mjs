import {chromium} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
import {enlargeText, restoreText} from '../guide/scripts/text-enlargement.mjs'
import {createServer} from 'node:http'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const server=createServer((req,res)=>{
 const f=req.url.split('/').at(-1)||'index.html'
 if(!fs.existsSync('site/'+f)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':({css:'text/css',html:'text/html',js:'application/javascript',svg:'image/svg+xml'})[f.split('.').at(-1)]||'text/plain'})
 res.end(fs.readFileSync('site/'+f))
})
await new Promise(res=>server.listen(0,'127.0.0.1',res))
const url='http://127.0.0.1:'+server.address().port+'/meet/local/'
const b=await chromium.launch({args:['--disable-gpu']})
let errors=[]
async function launch(w) {
 const phone=w<700
 const c=await b.newContext({viewport:{width:w,height:({1440:900,320:480,390:640})[w]},locale:'en-US',deviceScaleFactor:1,isMobile:phone,hasTouch:phone,acceptDownloads:true})
 await c.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
 const p=await c.newPage()
 p.setDefaultTimeout(2300)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.goto(url)
 return p
}
const shot=async(p,key)=>p.screenshot({path:'output/'+key+'.png'})
const viewport=p=>p.evaluate(()=>[innerWidth,innerHeight,document.body.scrollWidth,document.documentElement.scrollWidth])
async function audit(p,name){
 let rendered=await p.evaluate(auditInterface),axe=(await new AxeBuilder({page:p}).analyze()).violations
 fs.writeFileSync('output/'+name+'-audit.json',JSON.stringify({rendered,axe},null,2))
 console.log(name,await viewport(p),'axe',axe.map(x=>x.id+':'+x.nodes.length),'checks',JSON.stringify(rendered.findings?.slice(0,1)),rendered.findings?.length)
}
const state=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('heat-sheet')))))
const id=(n,event='E50')=>event+'-S'+String(n).padStart(3,'0')
const sel=(act,target)=>'[data-act="'+act+'"]'+(target?'[data-id="'+target+'"]':'')
const edit=n=>'.lane .edit'+sel('edit',id(n))
const data=(s,n,event)=>s.entries.find(x=>x.entry_id===id(n,event))
try{

for(const w of [1440,390,320]){
 const p=await launch(w)
 console.log('width',w,await viewport(p))
 await shot(p,'initial'+w)
 await audit(p,'initial'+w)
 await p.locator(edit(7)).click()
 await shot(p,'edit'+w)
 await audit(p,'edit'+w)
 await p.keyboard.press('Escape')
 for(const opt of [2,{factor:2,includeRoot:false}]){
  await p.evaluate(enlargeText,opt)
  console.log('enlarged',w,JSON.stringify(opt),await viewport(p))
  await shot(p,'zoom'+w+(opt===2?'all':'fixed'))
  await p.evaluate(restoreText)
 }
 await p.context().close()
}
assert.deepEqual(errors,[])
} finally{await b.close();server.close()}
