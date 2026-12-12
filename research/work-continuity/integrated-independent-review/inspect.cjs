const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright'),{execFileSync}=require('node:child_process')
const root=process.cwd(),out=path.resolve(process.env.OUT||__dirname), product={court:'apps/court-score/',mend:'apps/mend/',frame:'studies/frame-studio/',work:'work/'}
fs.mkdirSync(out,{recursive:true})
const save=(n,d)=>fs.writeFileSync(path.join(out,n),typeof d==='string'||Buffer.isBuffer(d)?d:JSON.stringify(d,null,2))
const server=http.createServer((req,res)=>{
 let file=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'')
 if(file.endsWith('/')||!file)file+='index.html'
 const p=path.resolve(root,'docs',file)
 if(!p.startsWith(root+'/docs/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.mjs':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.avif':'image/avif','.gif':'image/gif','.jpeg':'image/jpeg','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.txt':'text/plain','.md':'text/plain','.csv':'text/csv'})[path.extname(p)]||'application/octet-stream')
 fs.createReadStream(p).pipe(res)
})
let browser,origin
const sizes=[[1440,900],[390,844],[320,568],[320,480]]
async function page(size=0,key='',url=''){
 const [width,height]=sizes[size], ctx=await browser.newContext({viewport:{width,height},isMobile:size>0,hasTouch:size>0,acceptDownloads:true,locale:'en-US',timezoneId:'Asia/Taipei'})
 const p=await ctx.newPage()
 p.on('pageerror',e=>console.error('PAGE ERROR',key,e.message));p.setDefaultTimeout(3200)
 if(url||key)await p.goto(url||origin+product[key])
 await stable(p)
 return p
}
const stable=async p=>{await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(135)}
const shot=async (p,n,full=false)=>{await stable(p);await p.screenshot({path:path.join(out,n+'.jpg'),quality:89,fullPage:full,animations:'disabled'})}
const body=async p=>await p.locator('body').innerText()
const fields=async p=>p.locator('button,input,select,textarea,a,summary,[role=button],[tabindex]').evaluateAll(els=>els.filter(e=>e.getClientRects().length).map(e=>[e.tagName,e.getAttribute('type')||'',e.getAttribute('aria-label')||'',e.getAttribute('title')||'',e.innerText.replace(/\s+/g,' ').slice(0,128),e.getAttribute('placeholder')||'',e.value??'',e.getAttribute('href')||''].filter(Boolean).join('/')))
const press=async(p,k)=>p.keyboard.press(k)
const click=async(p,l)=>{if(p.viewportSize().width<600)await l.tap();else await l.click();await p.waitForTimeout(45)}
const btn=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const info=async(p)=>console.log((await body(p))+'\n--\n'+(await fields(p)).join('\n'))
async function run(f){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port+'/'
 try{browser=await chromium.launch({headless:true});await f()}catch(e){console.error(e);process.exitCode=1}
 finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
}
const file=async(p,l,name)=>{let [d]=await Promise.all([p.waitForEvent('download'),click(p,l)]);await d.saveAs(path.join(out,name));return d.suggestedFilename()}
const json=n=>JSON.parse(fs.readFileSync(path.join(out,n),'utf8'))
const upload=async(p,l,n)=>{let [fc]=await Promise.all([p.waitForEvent('filechooser'),click(p,l)]);await fc.setFiles(path.join(out,n));await stable(p)}
const mFiles=async p=>{if(!await btn(p,/Save workspace/).isVisible())await click(p,p.locator('summary').filter({hasText:'Files'}))}
const fSett=async p=>{if(!await btn(p,/Back up all/).isVisible())await click(p,btn(p,'Data and settings'))}
const lab=(p,n)=>p.getByLabel(n,{exact:true})
run(async()=>{let p=await page(0,'court'), q=await page(2,'court')
await click(p,btn(p,'Try 10–10'));console.log((await p.locator('body').ariaSnapshot()).slice(0,1750))
for(let i=0;i<2;i++){await click(p,p.locator('button[aria-label^="Add a point for Maya"]'));console.log((await body(p)).split('Best-of-three singles')[0])}
await click(p,p.locator('button[aria-label^="Undo point"]'))
console.log(await file(p,btn(p,'Save match JSON'),'court-probe.json'));console.log(JSON.stringify(json('court-probe.json')).slice(0,950))
await upload(q,btn(q,'Open JSON'),'court-probe.json');console.log((await fields(q)).slice(0,15),(await body(q)).slice(-360))
let m=await page(2,'mend');console.log('MEND IMAGES',await m.locator('img').count(),await m.locator('svg').count());await mFiles(m);await upload(m,btn(m,/Open workspace/),'mend-probe.json');await click(m,btn(m,'Open workspace'));console.log('MEND',(await fields(m)).filter(s=>s.includes("Clothes")),JSON.stringify(json('mend-probe.json')).slice(-520))
let f=await page(0,'frame');console.log('quote',await file(f,btn(f,'Download quote'),'frame-probe.html'));let v=await page(2,'','file://'+path.join(out,'frame-probe.html'));await info(v);console.log('drafts',JSON.stringify(json('frame-probe.json').drafts).slice(0,720))
})
