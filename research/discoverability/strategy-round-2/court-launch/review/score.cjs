const {withSite,inspect,write,aliases,comparison}=require('./browser.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const out=process.argv[2]||'replay'
const baseline=JSON.parse(fs.readFileSync('../original/productive-ui/apps/court-score/match.json','utf8'))
const other=x=>x==='A'?'B':'A', name='Maya Lin', makeScore=()=>({...baseline,players:baseline.players.map(p=>({...p})),points:[]})
// Independent rally replay. Previously completed games advance unless the match ends.
function replay(x){
 let wins=[0,0],p=[0,0],g=1,done=false,opening=x.firstServer
 for(const winner of x.points){
  if(done)throw new Error('Rally after winner')
  const i=winner==='A'?0:1
  p[i]++
  if(p[i]>=11&&p[i]-p[1-i]>=2){
   wins[i]++
   if(wins[i]>x.bestOf/2)done=true
   else {p=[0,0];g++;opening=other(opening)}
  }
 }
 const n=p[0]+p[1],change=n<20?Math.floor(n/2)%2:n%2
 return {g,p,wins,done,server:done?null:(change?other(opening):opening)}
}
const hit=async(loc)=>loc.page().viewportSize().width<800?loc.tap():loc.click()
async function scenario({visit,alias,base,entry},w,h){
 const dir=out+'/'+alias+'/'+w+'/';fs.mkdirSync(dir,{recursive:true});const events=[],pages=[]
 const log=(kind,info={})=>{events.push({kind,...info});write(dir+'trace.json',events)}
 async function open(width,height){
  let page=await visit(width,height);pages.push(page);page.on('dialog',d=>log('dialog',{message:d.message()}))
  return page
 }
 async function observe(page,tag,x,shot=false){
  await page.locator('#match').waitFor({state:'visible'});const expected=replay(x)
  const ui=await page.evaluate(()=>({text:document.body.innerText,inner:innerWidth,scroll:document.documentElement.scrollWidth,cards:[...document.querySelectorAll('button')].filter(e=>e.innerText.includes('points.')||e.innerText.includes('point.')).map(e=>({text:e.innerText,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom}))}))
  const txt=ui.text.replace(/\s+/g,' '), prefix='Game '+expected.g+'. '+x.players.map((p,i)=>p.name+' '+expected.p[i]+' point'+(expected.p[i]===1?'':'s')+', '+expected.wins[i]+' game'+(expected.wins[i]===1?'':'s')+' won.').join(' ')
  const last=expected.done?x.players[expected.wins[0]===2?0:1].name+' wins the match.':x.players.find(p=>p.id===expected.server).name+' serves next.'
  const correctState=txt.includes(prefix)&&txt.includes(last)
  const marker=expected.done?'WINNER':'SERVING', index=expected.done?(expected.wins[0]===2?0:1):expected.server==='A'?0:1
  const visibleMarker=ui.cards.length===2&&ui.cards[index].text.includes(marker)&&!ui.cards[1-index].text.includes(marker)
  log('observe',{tag,n:x.points.length,expected,correctState,visibleMarker,scroll:ui.scroll,inner:ui.inner,cards:ui.cards,text:txt.slice(0,490)})
  if(shot)await page.screenshot({path:dir+tag+'.png',animations:'disabled'})
 }
 async function add(page,x,who,tag,shot=false){
  await hit(page.getByRole('button',{name:/ADD 1 POINT/i}).nth(who==='A'?0:1))
  x.points.push(who);await observe(page,tag,x,shot)
 }
 async function undo(page,x,tag){
  await hit(page.locator('#undo'));x.points.pop();await observe(page,tag,x,true)
 }
 async function download(page,tag,x){
  const waiting=page.waitForEvent('download');await hit(page.locator('#download'))
  const d=await waiting,file=dir+tag+'.json';await d.saveAs(file);const got=JSON.parse(fs.readFileSync(file,'utf8'))
  let same=true;try{assert.deepEqual(got,x)}catch(e){same=false;log('difference',{tag,message:e.message})}
  log('download',{tag,file:tag+'.json',filename:d.suggestedFilename(),same,fields:Object.keys(got),points:got.points.length})
  return file
 }
 async function importFile(page,file){
  const waiting=page.waitForEvent('filechooser');await hit(page.locator('#open'));const f=await waiting;await f.setFiles(file);await page.waitForTimeout(120);log('open',{file})
 }
 let page
 try{
  const x=makeScore()
  page=await open(w,h);await observe(page,'start',x)
  for(let i=1;i<=20;i++)await add(page,x,i%2?'A':'B','pt'+i,i===20)
  await add(page,x,'A','advantage',true);await add(page,x,'A','game1',true)
  await hit(page.getByRole('button',{name:/Edit name for Maya Chen/}));await page.locator('input:visible').first().fill(name);await hit(page.getByText('Save name',{exact:true}));x.players[0].name=name
  await page.reload();await observe(page,'rename-reload',x,true)
  await undo(page,x,'undo-after-rename');await add(page,x,'A','game1-again')
  const exchange=await download(page,'handoff',x)
  const [w2,h2]=w===390?[320,568]:[390,844]
  const from=page;page=await open(w2,h2);log('freshContext',{w:w2,h:h2});await observe(page,'fresh',makeScore())
  await importFile(page,exchange);await observe(page,'import',x,true);await page.reload();await observe(page,'import-reload',x)
  await undo(page,x,'undo-received');await download(page,'received-undo',x);await add(page,x,'A','game1-restored')
  for(let i=1;i<=11;i++)await add(page,x,'B','second-'+i,i===11)
  for(let i=1;i<=11;i++)await add(page,x,'A','third-'+i,i===11)
  await download(page,'winner',x);await undo(page,x,'undo-winner')
  await add(page,x,'A','winner-again')
  await page.context().setOffline(false)
  const sw=await page.evaluate(async()=>navigator.serviceWorker?await Promise.race([navigator.serviceWorker.ready.then(x=>x.active?.state),new Promise(r=>setTimeout(()=>r('timeout'),1400))]):'no')
  await page.context().setOffline(true)
  try{
   await page.reload({timeout:3600});log('offline',{sw,result:'loaded'})
   await observe(page,'offline-reload',x,true);await undo(page,x,'offline-undo');await download(page,'offline-save',x)
  }catch(e){log('offline',{sw,error:e.message});await page.screenshot({path:dir+'offline-error.png'}).catch(()=>{})}
  await page.context().setOffline(false)
  page=from
  await hit(page.locator('#new-match'));await page.locator('input[name=player1]').fill('Jo Lee');await page.locator('input[name=player2]').fill('Alex Wu');await page.locator('input[name=event]').fill('Club Cup');await page.locator('input[name=table]').fill('7');await page.locator('select[name=server]').selectOption('A')
  await page.screenshot({path:dir+'new.png'});await hit(page.getByRole('button',{name:'Start match'}))
  const own=makeScore();own.players[0].name='Jo Lee';own.players[1].name='Alex Wu';own.firstServer='A'
  await add(page,own,'B','new-first');await add(page,own,'A','new-second',true);await page.reload();await observe(page,'new-reload',own)
  const liveText=(await page.locator('body').innerText()).replace(/\s+/g,' ');log('newMatch',{tableAndEvent:liveText.includes('Table 7')&&liveText.includes('Club Cup')})
  if(alias!=='original'){
   if(alias==='U01')await hit(page.locator('summary').first())
   await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));await page.screenshot({path:dir+'guide.png',fullPage:true})
   await hit(page.locator('#practice, #try').first());await page.waitForTimeout(160)
   const example=alias==='U08'?'practice.json':'deuce.json'
   const trial=JSON.parse(fs.readFileSync('../'+alias+'/site'+entry+example,'utf8'))
   await observe(page,'practice',trial,true);await add(page,trial,'A','practice-adv',true);await download(page,'practice-point',trial);await add(page,trial,'A','practice-game',true)
   await download(page,'practice-game',trial);await undo(page,trial,'practice-undo')
   await hit(page.locator(alias==='U08'?'#return':'#practice'));await page.waitForTimeout(180);await observe(page,'returned',own,true)
   await page.reload();await observe(page,'returned-reload',own)
   const url=page.url();log('return',{url})
   const ex=alias==='U09'?'practice-game.json':'practice-point.json'
   const exData=JSON.parse(fs.readFileSync(dir+ex,'utf8'))
   if(alias!=='U08'){
    const sample=JSON.parse(fs.readFileSync('../'+alias+'/site'+entry+'handoff.json','utf8'))
    try{assert.deepEqual(exData,sample);log('example',{ex,same:true})}catch(e){log('example',{ex,same:false,message:e.message})}
   }
   page=await open(w2,h2);await importFile(page,dir+ex);await observe(page,'example-open',exData,true)
   await undo(page,exData,'example-undo')
   if(alias==='U09'){await add(page,exData,'B','example-alt',true)}
   else{const win=alias==='U01'?'A':'B';await add(page,exData,win,'example-point');await add(page,exData,win,'example-end',true)}
   await download(page,'example-finish',exData)
  }
 }catch(e){
  log('harness-or-site-error',{message:e.stack});if(page)await inspect(page,dir+'failure').catch(()=>{});console.error(alias,w,e.message)
 }finally{
  for(const p of pages)await p.context().close()
  const issues=events.filter(e=>e.correctState===false||e.visibleMarker===false||e.inner<e.scroll||e.same===false||e.error||e.kind==='harness-or-site-error'||e.tableAndEvent===false)
  console.log(alias,w,'observed',events.filter(e=>e.kind==='observe').length,'downloads',events.filter(e=>e.kind==='download').length,'issues',issues.length,'first',JSON.stringify(issues[0]||{}).slice(0,920))
 }
}
;(async()=>{
 for(const alias of aliases) await withSite(alias,async site=>{
  await Promise.all(comparison.viewports.map(([w,h])=>scenario(site,w,h)))
 })
})().catch(e=>{console.error(e);process.exitCode=1})

