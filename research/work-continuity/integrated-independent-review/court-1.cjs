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
run(async()=>{for(const [name,fn]of Object.entries({court})){if(prefix===name||prefix==='all')await attempt(name,fn)}console.log(checks.length+' checks, '+checks.filter(x=>!x.ok).length+' failing');if(checks.some(x=>!x.ok))process.exitCode=1})
