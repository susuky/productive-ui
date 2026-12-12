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

async function work(here){
 const labels=['Brief','Sample','Source','Checks','License'],rel='docs/apps/court-score/',paths=['blob/main/'+rel+'TASK.md','/apps/court-score/match.json','tree/main/'+rel.slice(0,-1),'blob/main/'+rel+'evidence.md','blob/main/'+rel+'LICENSE']
 for(const i of [0,1,2,3]){
  let p=here(await page(i,'work'));const id='work-'+forSize(i)
  const fileMenu=()=>lab(p,'Files for Court Score'),tool=()=>p.getByRole('link',{name:/Court Score Open app/}),entry=n=>p.getByRole('link',{name:n+' for Court Score',exact:true})
  const gh='https://github.com/susuky/productive-ui/',linkTargets=[]
  await p.context().route('https://github.com/**',async r=>{linkTargets.push(r.request().url());await r.abort('blockedbyclient')})
  const state=async()=>({url:p.url().replace(origin,''),q:await p.getByRole('searchbox').inputValue(),selectors:await p.locator('select').evaluateAll(es=>es.map(e=>e.value)),results:await p.getByRole('link',{name:/Open app|View case/}).allInnerTexts()})
  const initial=await state();await capture(p,id+'-first');check(id+' initial',initial.results.length===24)
  const edge=async()=>{
   await fileMenu().evaluate(e=>e.scrollIntoView({block:'end',behavior:'instant'}));await p.waitForTimeout(250)
   await capture(p,id+'-bottom')
   const h=await fileMenu().boundingBox();check(id+' bottom setup',Math.abs(h.y+h.height-sizes[i][1])<3,h)
   if(i)await p.touchscreen.tap(h.x+20,h.y+20);else await keyboard(p,fileMenu())
   await p.waitForTimeout(460);await capture(p,id+'-menu')
   let hit=[];for(let n of labels){
    const b=await entry(n).evaluate(e=>{let r=e.getBoundingClientRect();return {y:r.y,bottom:r.bottom,x:r.x,right:r.right,hit:e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}})
    hit.push({n,...b})
   }
   check(id+' menu targets in viewport',hit.every(h=>h.hit&&h.y>=0&&h.bottom<=sizes[i][1]&&h.x>=0&&h.right<=sizes[i][0]),hit)
   const points=await tool().evaluate(a=>{
     const walker=document.createTreeWalker(a,NodeFilter.SHOW_TEXT),hits=[];let n
     while(n=walker.nextNode()){if(!/Open app|Court Score/.test(n.textContent))continue;const r=document.createRange();r.selectNodeContents(n);const b=r.getBoundingClientRect(),c=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);hits.push({name:n.textContent.trim(),x:b.x,y:b.y,canTap:a.contains(c),overlay:c?.innerText?.slice(0,28)})}
     return hits
   })
   check(id+' Open app and title unobscured',points.length>0&&points.every(h=>h.canTap),points)
   const last=hit.at(-1);if(i)await p.touchscreen.tap((last.x+last.right)/2,(last.y+last.bottom)/2);else await keyboard(p,entry('License'))
   await p.waitForTimeout(220);check(id+' activate bottom License route',linkTargets.at(-1)===gh+paths.at(-1),linkTargets.at(-1))
   await p.goto(origin+product.work);await stable(p)
  }
  if(i)await edge()
  await p.getByRole('searchbox').fill('court');await p.waitForTimeout(500)
  const steps=[await state()]
  for(let [n,t]of [['Project type','Tools'],['Task','Keep a record'],['Interface format','Cards']]){
    await lab(p,n).selectOption({label:t});await p.waitForTimeout(120);steps.push(await state())
  }
  const full=steps.at(-1),url=p.url();log(id+' filter states',steps)
  check(id+' type, task, format and search',full.q==='court'&&same(full.selectors,['tools','record','cards'])&&full.results.length===1&&full.results[0].includes('Court Score')&&['type=tools','job=record','format=cards','q=court'].every(v=>url.includes(v)),full)
  await capture(p,id+'-results')
  const q=await page(i,'',url);const prior=p;p=q;let shared=await state();p=prior;await q.context().close()
  check(id+' shared URL',same(full,shared),shared);await p.reload();await stable(p);check(id+' reload',same(full,await state()))
  await p.goBack();await stable(p);let back=await state();check(id+' history back',same(back,steps.at(-2)),back)
  await p.goForward();await stable(p);check(id+' forward',same(await state(),full))
  await click(p,tool());await stable(p);check(id+' usable relative product',p.url()===origin+product.court&&await btn(p,'New match').isVisible(),p.url());await p.goBack();await stable(p)
  check(id+' back from app',same(await state(),full),await state())
  if(!i){
   for(const [idx,n]of labels.entries()){
    await keyboard(p,fileMenu());await stable(p)
    if(idx===1){
     const isDownload=await entry(n).evaluate(a=>a.hasAttribute('download'));console.log('download attribute',isDownload)
     if(isDownload){await file(p,entry(n),'work-sample.json');check('work sample actually downloaded',json('work-sample.json').players.length===2);await p.goto(url);await stable(p);continue}
     let response=p.waitForResponse(r=>r.url()===origin+paths[idx].slice(1))
     await keyboard(p,entry(n));let sample=await response,raw=await sample.body();save('work-sample.json',raw)
     check('work sample actually opened',sample.ok()&&json('work-sample.json').players.length===2&&p.url()===sample.url(),{url:sample.url(),status:sample.status()});await p.goBack();await stable(p)
    }else{
     await keyboard(p,entry(n));await p.waitForTimeout(250)
     check('work request '+n,linkTargets.at(-1)===gh+paths[idx],linkTargets.at(-1))
     await p.goto(url);await stable(p)
    }
   }
   await p.getByRole('searchbox').fill('zzzzzz');await stable(p);await capture(p,id+'-empty')
  }
  await p.context().close()
 }
}
run(async()=>{for(const [name,fn]of Object.entries({work})){if(prefix===name||prefix==='all')await attempt(name,fn)}console.log(checks.length+' checks, '+checks.filter(x=>!x.ok).length+' failing');if(checks.some(x=>!x.ok))process.exitCode=1})
