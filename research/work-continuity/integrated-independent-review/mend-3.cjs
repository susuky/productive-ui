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

function overlaps(s){
 const min=t=>Number(t.slice(0,2))*60+Number(t.slice(3))
 const hits=[]
 for(const [i,a]of s.entries())for(const b of s.slice(i+1))for(const v of a.volunteers.filter(x=>b.volunteers.includes(x))){
 const t=Math.min(min(a.end),min(b.end))-Math.max(min(a.start),min(b.start));if(t>0)hits.push({v,ids:[a.id,b.id],minutes:t})
 }
 return hits
}
async function mend(here){
 let p=here(await page(0,'mend'))
 const draft='尚待修補，帶兩捲線，再問師傅',finished=draft+'是否需要換拉鍊。'
 const snap=async n=>{await mFiles(p);await file(p,btn(p,/Save workspace/),n+'.json');let data=json(n+'.json');if(await btn(p,/Save workspace/).isVisible())await click(p,p.locator('summary').filter({hasText:'Files'}));return data}
 await capture(p,'mend-first',true)
 const base=await snap('mend-original')
 check('mend original six',base.sessions.length===6&&overlaps(base.sessions).length===2&&base.sessions.every(r=>r.notes&&r.station&&r.volunteers.length>=1),{cases:base.sessions.map(r=>r.title),overlaps:overlaps(base.sessions),images:await p.locator('img').count(),fields:Object.keys(base.sessions[0])})
 const target=structuredClone(base.sessions);Object.assign(target[0],{start:'11:30',end:'12:45'})
 await keyboard(p,btn(p,/Edit Toasters/));await capture(p,'mend-edit')
 await keyboard(p,btn(p,/Move session to 11:30/));await keyboard(p,btn(p,'Save'));await capture(p,'mend-moved',true)
 let moved=await snap('mend-adjusted'),hits=overlaps(moved.sessions)
 check('mend independent 1 conflict, no stray edits',same(target,moved.sessions)&&hits.length===1&&hits[0].minutes===15&&(await body(p)).includes('Overlaps 1')&&same(moved.history,[...base.history,base.sessions]),hits)
 await click(p,btn(p,/Edit notes for Clothes/));await lab(p,'Handover notes').fill(draft);await capture(p,'mend-draft');await click(p,btn(p,'Close notes'))
 await p.getByRole('combobox').selectOption({label:'Priya Shah'});await capture(p,'mend-priya')
 const filterOK=async()=>{const t=await p.locator('button').evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>e.getAttribute("aria-label")||"").filter(n=>/^(Edit |Resume draft for )/.test(n)).join(" "));return await p.getByRole('combobox').inputValue()==='p1'&&target.every(r=>t.includes(r.title)===r.volunteers.includes('p1'))}
 check('mend priya filtered',await filterOK());await p.waitForTimeout(2000);await p.reload();await stable(p);await capture(p,'mend-reopen');check('mend reopened',await filterOK())
 const work=await snap('mend-transfer')
 check('mend full draft workspace',same(work.sessions,target)&&same(work.history,[...base.history,base.sessions])&&same(work.noteDrafts,[['s2',draft]])&&work.view.volunteer==='p1',{drafts:work.noteDrafts,history:work.history.length,view:work.view})
 p=here(await openAgain(p,'mend'));await capture(p,'mend-new-tab');let afterClose=await snap('mend-new-tab')
 check('mend close and reopen tab preserves complete workspace',same(afterClose,work)&&await filterOK(),{before:work.noteDrafts,after:afterClose.noteDrafts,view:afterClose.view,history:afterClose.history.length})
 for(const i of [1,2,3]){
  await p.context().close();p=here(await page(i,'mend'));const id='mend-'+forSize(i)
  await capture(p,id+'-first');await mFiles(p);await capture(p,id+'-files');await upload(p,btn(p,/Open workspace/),'mend-transfer.json')
  await capture(p,id+'-confirm');await click(p,btn(p,'Open workspace'));await capture(p,id+'-opened',true);let imported=await snap(id+'-imported')
  check(id+' import full history and filter',same(work,imported)&&await filterOK(),{view:imported.view,history:imported.history.length,drafts:imported.noteDrafts})
  await click(p,btn(p,/Resume draft for Clothes/));await capture(p,id+'-resume');check(id+' draft visible',await lab(p,'Handover notes').inputValue()===draft)
  await lab(p,'Handover notes').fill(finished);await click(p,btn(p,'Save note'));let final=await snap(id+'-finished'), expected=structuredClone(target);expected[1].notes=finished
  check(id+' completed note, others intact',same(final.sessions,expected)&&final.noteDrafts.length===0&&final.history.length===3&&await filterOK(),{drafts:final.noteDrafts,history:final.history.length})
  if(i===1){
   await mFiles(p);await file(p,btn(p,/Spreadsheet/),'mend.csv')
   await mFiles(p);await file(p,btn(p,/Shareable schedule/),'mend.html')
   const csv=fs.readFileSync(path.join(out,'mend.csv'),'utf8'),html=await page(i,'','file://'+path.join(out,'mend.html')),text=await body(html)
   log('mend csv',csv);log('mend html',text)
   check('mend csv all sessions incl unfiltered names and notes',expected.every(r=>csv.includes(r.title)&&csv.includes(r.notes))&&csv.includes('11:30')&&csv.includes('12:45'),csv.slice(0,480))
   check('mend html all sessions incl unfiltered names and notes',expected.every(r=>text.includes(r.title)&&text.includes(r.notes))&&text.includes('11:30')&&text.includes('12:45'),text.slice(0,480))
   await capture(html,'mend-shareable',true);await html.context().close()
  }
  await click(p,btn(p,/Undo last change/));await capture(p,id+'-undo-note')
  const unote=await snap(id+'-undo-note');check(id+' undo note, history and hidden items',same(unote.sessions,target)&&same(unote.history,work.history)&&await filterOK(),{noteDrafts:unote.noteDrafts,history:unote.history.length,view:unote.view})
  await click(p,btn(p,/Undo last change/));await capture(p,id+'-undo-time')
  let utime=await snap(id+'-undo-time');check(id+' undo time and all cases',same(utime.sessions,base.sessions)&&same(utime.history,base.history)&&overlaps(utime.sessions).length===2&&await filterOK(),{noteDrafts:utime.noteDrafts,history:utime.history.length,view:utime.view})
  await p.getByRole('combobox').selectOption({label:'Everyone'});await capture(p,id+'-restored',true)
 }
}
run(async()=>{for(const [name,fn]of Object.entries({mend})){if(prefix===name||prefix==='all')await attempt(name,fn)}console.log(checks.length+' checks, '+checks.filter(x=>!x.ok).length+' failing');if(checks.some(x=>!x.ok))process.exitCode=1})
