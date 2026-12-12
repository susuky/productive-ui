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

const same=require('node:util').isDeepStrictEqual
const actions=[],checks=[],prefix=process.argv[2]||'all',flush=()=>{save(prefix+'-actions.json',actions);save(prefix+'-checks.json',checks)}
const log=(id,detail)=>actions.push({id,detail})
const check=(id,ok,detail)=>{checks.push({id,ok:!!ok,detail});if(!ok)console.log('FAIL',id,JSON.stringify(detail)?.slice(0,420))}
const forSize=i=>sizes[i].join('x')
async function capture(p,n,full=false){
 await shot(p,n,full)
 const layout=await p.evaluate(()=>{
 const clips=[]
 for(const e of document.querySelectorAll('body *')){
  const st=getComputedStyle(e),b=e.getBoundingClientRect()
  if(!b.width||!b.height||st.visibility==='hidden'||b.width<4||b.height<4||!e.innerText?.trim()||['OPTION','SELECT','SCRIPT','STYLE','HEAD'].includes(e.tagName))continue
  if((e.scrollWidth>e.clientWidth+2&&['hidden','clip'].includes(st.overflowX))||(e.scrollHeight>e.clientHeight+2&&['hidden','clip'].includes(st.overflowY))){
   clips.push([e.tagName,e.innerText.trim().slice(0,88),e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight])
  }
 }
 return {w:innerWidth,doc:document.documentElement.scrollWidth,clips}
 })
 log(n,{layout,text:(await body(p)).slice(0,3200)})
 check(n+' width',layout.doc<=p.viewportSize().width+1&&layout.w===p.viewportSize().width,layout)
 if(layout.clips.length)console.log('check text',n,JSON.stringify(layout.clips).slice(0,360))
}
const keyboard=async(p,l,key='Enter')=>{await l.focus();await press(p,key);await p.waitForTimeout(60)}
const openAgain=async(p,key)=>{const ctx=p.context(),url=p.url();await p.close();const q=await ctx.newPage();q.setDefaultTimeout(3500);await q.goto(url);await stable(q);log(key+' reopen',url);return q}
const attempt=async (name,fn)=>{let p;console.log('BEGIN',name);try{await fn(x=>(p=x));console.log('END',name)}catch(e){
 console.error('ERROR',name,e);check(name+' incomplete',false,e.stack);if(p&&!p.isClosed()){await shot(p,name+'-error').catch(()=>{});log(name+' error',{text:await body(p).catch(()=>''),fields:(await fields(p).catch(()=>[])).map(x=>x.slice(0,120)).slice(0,50)})}
 }finally{flush();for(const ctx of browser.contexts())await ctx.close()}
}
run(async()=>{let p=await page(2,'work'),s=p.locator('summary').filter({has:p.getByText('Files')})
s=p.getByLabel('Files for Court Score',{exact:true});console.log('s',await s.count());await s.evaluate(e=>e.scrollIntoView({block:'end'}));await p.waitForTimeout(650);console.log(await s.boundingBox());await s.tap();await p.waitForTimeout(550);console.log(await s.boundingBox());await shot(p,'w-menu')
console.log(await p.getByRole('link',{name:/for Court Score|Court Score Open/}).evaluateAll(es=>es.map(e=>[e.outerText.slice(0,86),e.target,e.download,e.href,e.getBoundingClientRect().toJSON()])))
await press(p,'Escape');for(let [n,t]of [['Project type','Tools'],['Task','Keep a record'],['Interface format','Cards']]){await lab(p,n).selectOption({label:t});console.log('url',p.url(),(await body(p)).match(/\d+ project.*/)?.[0])}
await p.getByRole('searchbox').fill('court');await p.waitForTimeout(550);console.log('final',p.url());await p.goBack();await stable(p);console.log('back',p.url(),await p.getByRole('searchbox').inputValue())
})
