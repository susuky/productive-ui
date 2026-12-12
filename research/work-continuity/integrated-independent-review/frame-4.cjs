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

async function frame(here){
 let p=here(await page(0,'frame'))
 const input='match-print.jpg',title='冬季聯賽紀念照',cust='鄭佳文',memo='保留原圖，四周等寬留白。',draft='待確認裝裱日期'
 if(!fs.existsSync(path.join(out,input)))fs.copyFileSync(path.join(__dirname,input),path.join(out,input))
 const snap=async n=>{await fSett(p);await file(p,btn(p,/Back up all/),n+'.json');let data=json(n+'.json');if(await btn(p,/Close settings/).isVisible())await click(p,btn(p,/Close settings/));return data}
 await capture(p,'frame-first');let base=await snap('frame-original')
 check('frame six jobs',base.records.length===6&&base.records.every(r=>r.photo?.data&&r.customer&&r.title),base.records.map(r=>[r.code,r.title,r.customer,r.photo?.name]))
 await keyboard(p,btn(p,/New job/));await capture(p,'frame-new')
 await lab(p,'Artwork title').fill(title);await lab(p,'Customer').fill(cust)
 await lab(p,'Width (cm)').fill('20');await lab(p,'Height (cm)').fill('30')
 await upload(p,btn(p,/Choose image/),input)
 await click(p,p.getByText('Price breakdown',{exact:true}))
 for(const [material,glaze,rate,sqm]of [['Wood','Standard glass',420,800],['Wood','Low reflection',420,1600],['Aluminum','Standard glass',360,800],['Aluminum','Low reflection',360,1600]]){
  let fee=(20+30)*2/100*rate+(20*30)/10000*sqm+450
  await keyboard(p,btn(p,new RegExp(material+'.*'+glaze)))
  let b=(await body(p)).split('Price breakdown').pop();log('price',{material,glaze,b})
  check('frame '+material+' '+glaze,b.includes('NT$'+fee)&&b.includes('1 m × '+rate)&&b.includes('0.06 m² × '+sqm),{fee,text:b})
 }
 if(!await lab(p,'Customer notes included in quote').isVisible())await click(p,p.locator('summary').filter({hasText:'Customer notes'}));await lab(p,'Customer notes included in quote').fill(memo)
 await capture(p,'frame-materials',true);await keyboard(p,btn(p,'Save job'));await stable(p);await capture(p,'frame-saved')
 const suggested=await file(p,btn(p,'Download quote'),'frame-quote.html');log('html download',suggested)
 let orig=await snap('frame-saved')
 const verifyOrig=r=>r?.photo?.name===input&&r.photo.data===('data:image/jpeg;base64,'+fs.readFileSync(path.join(out,input)).toString('base64'))
 const newjob=orig.records.find(r=>r.title===title)
 check('frame original jobs unchanged and new image',orig.records.length===7&&base.records.every(r=>same(r,orig.records.find(x=>x.id===r.id)))&&newjob?.customer===cust&&newjob.notes===memo&&verifyOrig(newjob),{newCode:newjob?.code,photo:newjob?.photo?.name,customer:newjob?.customer,notes:newjob?.notes})
 await click(p,btn(p,/New job/));await lab(p,'Artwork title').fill(draft);await lab(p,'Width (cm)').fill('16');await p.waitForTimeout(1000)
 await capture(p,'frame-draft');p=here(await openAgain(p,'frame'));await capture(p,'frame-reopened')
 let x=await snap('frame-transfer')
 check('frame reopen original + added + draft',same(x.records,orig.records)&&x.drafts.length===1&&x.drafts[0].title===draft&&x.drafts[0].width==='16',{records:x.records.length,drafts:x.drafts.map(r=>[r.title,r.width])})
 for(const i of [0,1,2,3]){
  await p.context().close();p=here(await page(i,'','file://'+path.join(out,'frame-quote.html')));const id='frame-'+forSize(i)
  await capture(p,id+'-quote',true)
  const qt=await body(p);check(id+' opened actual quote', [title,cust,'20 × 30 cm','Aluminum','Low-reflection glass','906',memo,'360','1600','450'].every(t=>qt.includes(t)),qt)
  const downloaded=await file(p,p.getByRole('link',{name:'Download original'}),id+'-original.jpg')
  check(id+' retrieved original artwork',downloaded===input&&fs.readFileSync(path.join(out,id+'-original.jpg')).equals(fs.readFileSync(path.join(out,input))),downloaded)
  await p.evaluate(()=>{window.addEventListener('beforeprint',()=>console.info('print dialog requested'),{once:true})})
  const request=p.waitForEvent('console',{predicate:m=>m.text()==='print dialog requested',timeout:1800}).then(()=>true,()=>false)
  await click(p,btn(p,/Print/));check(id+' print button invoked',await request)
  let pdf=path.join(out,id+'-print.pdf');await p.pdf({path:pdf,format:'A4',printBackground:true});let txt=execFileSync('pdftotext',[pdf,'-'],{encoding:'utf8'});save(id+'-print.txt',txt)
  check(id+' printed A4 contents',[cust,title,'20 × 30 cm','Aluminum','Low-reflection glass','906',memo].every(t=>txt.replace(/\s+/g,'').includes(t.replace(/\s+/g,''))),txt)
  if(!i)continue
  await p.context().close();p=here(await page(i,'frame'));await capture(p,id+'-first');await fSett(p);await capture(p,id+'-settings')
  await upload(p,btn(p,/Import job file/),'frame-transfer.json');await capture(p,id+'-confirm')
  await click(p,btn(p,'Import and merge'));await stable(p)
  if(await btn(p,/Close settings/).isVisible())await click(p,btn(p,/Close settings/))
  await capture(p,id+'-import');const selectedBefore=await lab(p,'Artwork title').inputValue();if(await btn(p,'Back to jobs').isVisible())await click(p,btn(p,'Back to jobs'));let y=await snap(id+'-imported')
  const keep=(a,b)=>a.length===b.length&&a.every(r=>same(r,b.find(t=>t.id===r.id)))
  check(id+' all records, images, drafts and settings preserved',keep(x.records,y.records)&&keep(x.drafts,y.drafts)&&same({...x.settings,selected:null},y.settings)&&x.drafts.find(d=>d.id===x.settings.selected)?.title===selectedBefore,{selectedBefore,records:y.records.map(r=>[r.code,r.title,r.photo?.name]),drafts:y.drafts.map(r=>[r.title,r.width])})
  await click(p,btn(p,new RegExp(title)));await capture(p,id+'-case',true)
  check(id+' selected job',await lab(p,'Artwork title').inputValue()===title&&await lab(p,'Width (cm)').inputValue()==='20'&&(await body(p)).includes('906')&&verifyOrig(y.records.find(r=>r.title===title)))
  await click(p,btn(p,'Back to jobs'));await stable(p)
  if(!await btn(p,new RegExp(draft)).isVisible()){await p.goto(origin+product.frame);await stable(p)}
  await click(p,btn(p,new RegExp(draft)));await capture(p,id+'-draft',true)
  const addArt=btn(p,'Add original artwork'),artBounds=await addArt.evaluate(e=>{const box=e.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(e);let t=r.getBoundingClientRect();return {control:[box.top,box.bottom],content:[t.top,t.bottom]}})
  check(id+' artwork placeholder stays in control',artBounds.control[0]<=artBounds.content[0]&&artBounds.content[1]<=artBounds.control[1],artBounds)
  check(id+' selected draft',await lab(p,'Artwork title').inputValue()===draft&&await lab(p,'Width (cm)').inputValue()==='16')
 }
}
run(async()=>{for(const [name,fn]of Object.entries({frame})){if(prefix===name||prefix==='all')await attempt(name,fn)}console.log(checks.length+' checks, '+checks.filter(x=>!x.ok).length+' failing');if(checks.some(x=>!x.ok))process.exitCode=1})
