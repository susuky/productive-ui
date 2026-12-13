import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import path from 'node:path'
import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {auditInterface} from '../../skills/productive-ui/scripts/audit-interface.mjs'
import {enlargeText,restoreText} from '../../skills/productive-ui/scripts/text-enlargement.mjs'
import {measureWorkspace} from '../../skills/productive-ui/scripts/measure-workspace.mjs'
export const work=path.resolve(process.env.WORK_PRODUCTS_OUTPUT_DIR||'.artifacts/work-products')
await mkdir(work,{recursive:true})
export const errors=[]
export const server=createServer(async(req,res)=>{
  let url=new URL(req.url,'http://localhost').pathname
  if(url.endsWith('/'))url+='index.html'
  if(url==='/player.html')return res.writeHead(200,{'Content-Type':'text/html'}).end('<title>Playback</title><video width="960" controls src="/apps/subtitle-studio/sundown.webm"><track kind="subtitles" default src="/test.vtt" srclang="en"></video>')
  const file=url==='/test.vtt'?work+'/timed.vtt':'docs'+url
  const data=await readFile(file).catch(()=>null)
  if(!data)return res.writeHead(404).end()
  const type={'.svg':'image/svg+xml','.js':'text/javascript','.json':'application/json','.css':'text/css','.html':'text/html','.webm':'video/webm','.woff2':'font/woff2','.vtt':'text/vtt','.jpg':'image/jpeg'}[path.extname(file)]
  res.writeHead(200,{'Content-Type':type||'application/octet-stream','Content-Length':data.length}).end(data)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
export const origin='http://127.0.0.1:'+server.address().port
export const productOrigin=(process.env.WORK_PRODUCTS_ORIGIN||origin).replace(/\/$/,'')
export const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--disable-gpu']})
export async function open(name,width=1440,height=900){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<600})
 const p=await ctx.newPage()
 p.setDefaultTimeout(3500)
 p.setDefaultNavigationTimeout(30000)
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 await p.goto(productOrigin+'/apps/'+name+'/')
 await p.evaluate(async()=>{await document.fonts.ready;await navigator.serviceWorker.ready})
 return p
}
export async function download(p,selector,name){
 const wait=p.waitForEvent('download')
 await p.locator(selector).click()
 const d=await wait
 await d.saveAs(work+'/'+name)
 return readFile(work+'/'+name,'utf8')
}
export async function audit(p,id,workspace,records,text){
 await p.screenshot({path:work+'/'+id+'.jpg',quality:90})
 const measure=await p.evaluate(measureWorkspace,{workspace,records,text})
 await writeFile(work+'/'+id+'.json',JSON.stringify(measure,null,2))
 const r=await p.evaluate(auditInterface,{root:'body',minTextPx:14,targetPx:24})
 const axe=await new AxeBuilder({page:p}).analyze()
 await writeFile(work+'/'+id+'-audit.json',JSON.stringify({rendered:r,axe:axe.violations},null,2))
 const widths=[]
 for(const opt of [null,2,{factor:2,includeRoot:false}]){
   if(opt)await p.evaluate(enlargeText,opt)
   const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
   widths.push(w)
   if(w)await p.screenshot({path:work+'/'+id+'-'+widths.length+'.jpg',quality:85})
   if(opt)await p.evaluate(restoreText)
 }
 assert(widths.every(w=>w===0),id+' horizontal overflow')
 assert.equal(r.findings.length,0,id+' rendered findings')
 assert.deepEqual(axe.violations,[],id+' accessibility findings')
 console.log(id,'overflow',widths,'rendered',r.findings.length,JSON.stringify(r.findings.slice(0,3)).slice(0,670),'axe',JSON.stringify(axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).slice(0,400))
}
export async function done(){await browser.close();server.close();assert.deepEqual(errors,[])}
