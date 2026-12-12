const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require(require.resolve('playwright',{paths:[process.cwd()]})),{execFileSync}=require('node:child_process')
const root=path.resolve(process.env.PRODUCT_ROOT||process.cwd()),out=path.resolve(process.env.OUT||path.join(__dirname,'replay-output')), product={court:'apps/court-score/',mend:'apps/mend/',frame:'studies/frame-studio/',work:'work/'}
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

function courtState(s,first=1){
 const finals=[],won=[0,0];let points=[0,0],done=false
 for(const c of s){if(done)throw Error('sequence ends earlier');const i=c==='A'?0:1;points[i]++
 if(points[i]>=11&&points[i]-points[1-i]>=2){won[i]++;finals.push(points);done=won[i]===2;if(!done)points=[0,0]}}
 const total=points[0]+points[1],serving=done?-1:(first+finals.length+(total<20?Math.floor(total/2):total-20))%2
 return {points,won,finals,done,serving}
}
async function court(here){
 let p=here(await page(0,'court')),names=['Maya Chen','Léo Martins'],s='',first=1
 const add=i=>btn(p,/Add 1 point for/i).nth(i)
 const verify=async label=>{
  const expected=courtState(s,first)
  const state=await p.evaluate(()=>({text:document.querySelector('main').innerText.split('Choose New')[0],finals:[...document.querySelectorAll('[role=img]')].map(x=>x.getAttribute('aria-label')).filter(x=>x?.includes('final.')),serve:[...document.querySelectorAll('button')].filter(b=>b.innerText.includes('SERVING')).map(b=>b.innerText)}))
  const {points,won,finals,done,serving}=expected
  let ok=points.every((v,i)=>state.text.includes(names[i]+' '+v+' point')&&state.text.includes(v+' point'+(v===1?'':'s')+', '+won[i]+' game'))
  ok=ok&&state.finals.length===finals.length&&finals.every(([a,b],i)=>state.finals[i]?.includes(names[0]+' '+a+', '+names[1]+' '+b))
  ok=ok&&(done?(state.serve.length===0&&state.text.includes('MATCH COMPLETE')):(state.serve.length===1&&state.serve[0].includes(names[serving])&&state.text.includes(names[serving]+' serves next')))
  if(s)ok=ok&&state.text.includes(s.length+' rall')&&state.text.includes('Last point by '+names[s.endsWith('A')?0:1])
  const rec={label,seq:s,expected,state,ok};log('court',rec);if(!ok)console.log('mismatch',label,s.length,state.text.slice(-190))
  return ok
 }
 let oks=[]
 const play=async (seq,how='click')=>{for(let c of seq){const a=add(c==='A'?0:1);if(how==='key'){await a.focus();await press(p,'Space')}else if(how==='tap')await a.tap();else await a.click()
 s+=c;oks.push(await verify(how))}}
 const undo=async how=>{const l=btn(p,/Undo point/);if(how==='key')await keyboard(p,l);else await click(p,l);s=s.slice(0,-1);oks.push(await verify('undo'))}
 await capture(p,'court-first');await click(p,btn(p,'Try 10–10'));await capture(p,'court-example');await click(p,btn(p,'Back to match'))
 check('court sample and back',(await body(p)).includes('Friday Ladder')&&await verify('init'))
 await play('AB'.repeat(10),'key');await capture(p,'court-deuce')
 await play('ABAA');await capture(p,'court-next');await play('B'.repeat(11));await capture(p,'court-third')
 await play('AB'.repeat(10)+'A');await capture(p,'court-match-point')
 await click(p,btn(p,/Edit name for Maya/));names[0]='陳曉晴';await lab(p,'Player name').fill(names[0]);await press(p,'Enter');await undo('key')
 await capture(p,'court-renamed-undo');p=here(await openAgain(p,'court'));oks.push(await verify('reopened'));await capture(p,'court-reopen')
 await file(p,btn(p,'Save match JSON'),'court-transfer.json')
 const match=json('court-transfer.json')
 check('court save',match.points.join('')===s&&match.players[0].name===names[0]&&match.firstServer==='B'&&match.table===3&&match.event==='Friday Ladder',match)
 await p.context().close();p=here(await page(1,'court'));await capture(p,'court-phone-first');await upload(p,btn(p,'Open JSON'),'court-transfer.json');await capture(p,'court-import')
 oks.push(await verify('imported'));await file(p,btn(p,'Save match JSON'),'court-after.json');check('court identical reopened file',same(match,json('court-after.json')))
 await undo('tap');await play('BAA','tap');await capture(p,'court-win');await undo('tap');await play('A','tap')
 check('court each rally and rename, undo, reopen and transfer',oks.every(Boolean),{states:oks.length,incorrect:oks.filter(v=>!v).length})
 for(const i of [2,3]){
  await p.context().close();p=here(await page(i,'court'));const id='court-'+forSize(i)
  await capture(p,id+'-first');await click(p,btn(p,'New match'));await capture(p,id+'-new')
  names=['許可','王佳'];for(const [label,value]of [['Player 1',names[0]],['Player 2',names[1]],['Event','冬季聯賽'],['Table','8']])await lab(p,label).fill(value)
  await p.locator('select').selectOption({index:0});await click(p,btn(p,'Start match'));s='';first=0;oks=[await verify('new')]
  await play('AB','tap');await undo('tap');await play('B','tap')
  await file(p,btn(p,'Save match JSON'),id+'-new.json')
  let j=json(id+'-new.json');check(id+' new and touch scoring',oks.every(Boolean)&&j.event==='冬季聯賽'&&j.table===8&&j.firstServer==='A',j)
  if(i===2){await play('AB'.repeat(99),'key');await file(p,btn(p,'Save match JSON'),'court-long.json');check('court 200 rallies',oks.every(Boolean)&&s.length===200,{states:oks.length,incorrect:oks.filter(v=>!v).length})}
  else{p=here(await page(i,'court'));await upload(p,btn(p,'Open JSON'),'court-long.json');s='AB'.repeat(100);check('court long reopen short phone',await verify('100–100'))}
  await capture(p,id+'-long');let dims=await p.getByText('100',{exact:true}).evaluateAll(es=>es.map(e=>{let b=e.getBoundingClientRect(),a=e.closest('button').getBoundingClientRect(),r=document.createRange();r.selectNodeContents(e);let t=r.getBoundingClientRect();return [a.left,t.left,t.right,a.right,b.top,b.bottom]}))
  check(id+' three digits visible',dims.length===2&&dims.every(([l,x,y,r])=>l<=x&&r>=y),dims)
 }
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
run(async()=>{for(const [name,fn]of Object.entries({court,mend,frame,work})){if(prefix===name||prefix==='all')await attempt(name,fn)}console.log(checks.length+' checks, '+checks.filter(x=>!x.ok).length+' failing');if(checks.some(x=>!x.ok))process.exitCode=1})
