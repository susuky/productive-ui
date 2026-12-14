import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import {chromium} from 'playwright'
export const prefix='/productive-ui/arena/', root=path.resolve('../../../../docs/arena'), inputs=path.resolve('../../inputs')
export const dims={1440:900,390:640,320:480}
export const save=(file,z)=>fs.writeFileSync(file,JSON.stringify(z,null,2)+'\n')
export const log=(file,z)=>fs.appendFileSync(file,JSON.stringify({t:new Date().toISOString(),...z})+'\n')
export const opts=w=>({viewport:{width:w,height:dims[w]},deviceScaleFactor:1,hasTouch:w<600,isMobile:w<600,locale:'en-US',acceptDownloads:true})
export const tick=(n=150)=>new Promise(r=>setTimeout(r,n))
export const product=id=>'candidates/eighth-'+id+'/index.html'
export const link=p=>p.url().replace(/^http:\/\/127.0.0.1:\d+/,'')
export async function run(main){
 const server=http.createServer((q,s)=>{
  const u=decodeURIComponent(new URL(q.url,'http://localhost').pathname)
  const target=path.resolve(root,u.slice(prefix.length)+(u.endsWith('/')?'index.html':''))
  if(!u.startsWith(prefix)||!target.startsWith(root+'/')||!fs.existsSync(target)||!fs.statSync(target).isFile()){s.writeHead(404);s.end();return}
  s.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webp':'image/webp','.wasm':'application/wasm','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2','.sql':'text/plain; charset=utf-8','.sqlite':'application/vnd.sqlite3'})[path.extname(target)]||'application/octet-stream'})
  fs.createReadStream(target).pipe(s)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+server.address().port+prefix
 let b
 try{
 b=await chromium.launch({headless:true})
 console.log('review',b.version(),base)
 await main(b,base)
 }finally{await b?.close();server.closeAllConnections();await new Promise(r=>server.close(r));console.log('closed')}
}
export async function openPage(ctx,issue){
 let p=await ctx.newPage();p.setDefaultTimeout(3800);p.setDefaultNavigationTimeout(12000)
 p.on('pageerror',e=>issue({event:'pageerror',error:e.message,url:link(p)}))
 p.on('response',r=>{if(r.status()>=400) issue({event:'http',error:r.status(),url:r.url()})})
 p.on('requestfailed',r=>issue({event:'requestfailed',error:r.failure()?.errorText,url:r.url()}))
 return p
}
export async function view(p){return p.evaluate(()=>{
 const f=document.activeElement,r=f.getBoundingClientRect()
 const active=[f.tagName,f.id,f.className,(f.getAttribute('aria-label')||f.textContent.trim().replace(/\s+/g,' ')).slice(0,55),Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height),f.matches(':focus-visible'),getComputedStyle(f).outline]
 return {title:document.title,width:innerWidth,screen:visualViewport.width,scale:visualViewport.scale,height:innerHeight,scroll:document.documentElement.scrollWidth,scrollY,scrollX,lang:navigator.language,touch:navigator.maxTouchPoints,active}
})}
export async function controls(p){return p.locator('button,a[href],input,textarea,select,summary,[contenteditable="true"],[role="button"]').evaluateAll(ls=>ls.filter(e=>e.getClientRects().length||e.type==='file').map(e=>[e.tagName.toLowerCase(),e.id||e.className,e.type,e.getAttribute('aria-label')||e.title||e.placeholder||'',e.tagName==='SELECT'?e.value:e.textContent.trim().replace(/\s+/g,' ').slice(0,45),e.disabled?'disabled':''].filter(Boolean).join(' ')))}
export async function shot(p,file){if(fs.existsSync(file))throw Error("Already exists: "+file);await p.screenshot({path:file,timeout:4500})}

