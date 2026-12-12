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
run(async()=>{for(let k of ['court','mend','frame','work']){try{
let p=await page(0,k), q=await page(2,k);p.on('dialog',async d=>{console.log('dialog',d.message());await d.accept()});q.on('dialog',async d=>{console.log('dialog',d.message());await d.accept()})
let importBtn,exportBtn,n=k+'-probe.json'
if(k==='court'){
 await click(p,btn(p,'Try 10–10'))
 for(let i=0;i<2;i++){await click(p,btn(p,/Add a point for Maya/));console.log((await body(p)).split('Best-of-three singles')[0])}
 await click(p,btn(p,/Undo point/));exportBtn=btn(p,'Save match JSON');importBtn=btn(q,'Open JSON')
}else if(k==='mend'){
 await click(p,btn(p,/Edit Toasters/));await click(p,btn(p,/Move session/));console.log((await body(p)).slice(-550));if(await btn(p,'Save').isVisible())await click(p,btn(p,'Save'))
 await click(p,btn(p,/Edit notes for Clothes/));await lab(p,'Handover notes').fill('未完成繁體測試');await click(p,btn(p,'Close notes'));await stable(p)
 console.log('after note', (await body(p)).slice(0,850));await mFiles(p);await mFiles(q);exportBtn=btn(p,/Save workspace/);importBtn=btn(q,/Open workspace/)
}else if(k==='frame'){
 await click(p,btn(p,/New job/));await lab(p,'Artwork title').fill('臺灣');await lab(p,'Width (cm)').fill('20');await lab(p,'Height (cm)').fill('30');await click(p,btn(p,/Aluminum.*Low reflection/));await click(p,p.getByText('Price breakdown',{exact:true}));console.log((await body(p)).slice(-850));await fSett(p);await fSett(q);exportBtn=btn(p,/Back up all/);importBtn=btn(q,/Import job file/)
}else{
 let s=p.getByRole('searchbox');await s.fill('court');await p.waitForTimeout(500);console.log(p.url(),await body(p));for(let l of ['Task','Interface format','Project type']){
 let a=p.getByLabel(l,{exact:true});let opts=await a.locator("option").allTextContents();for(let o of opts.slice(1)){await a.selectOption({label:o});if(await p.getByRole('link',{name:/Court Score Open/}).isVisible())console.log('match',o,p.url())}await a.selectOption({index:0})}continue
}
console.log('saved',await file(p,exportBtn,n));let j=json(n);console.log('keys',Object.keys(j),JSON.stringify(j).slice(0,1250))
let old=await body(q);await upload(q,importBtn,n);console.log('after import',(await body(q)).split('\n').filter(x=>!old.split('\n').includes(x)),(await fields(q)).filter(x=>/confirm|restore|open|import|apply|accept|save|replace/i.test(x)))
}catch(e){console.error(e)}}})
