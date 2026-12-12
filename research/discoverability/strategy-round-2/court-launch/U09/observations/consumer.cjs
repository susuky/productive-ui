const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const out='observations/'+process.argv[2],ENTRY=process.env.ENTRY,report={at:new Date(),steps:[],errors:[]}
const template=JSON.parse(fs.readFileSync('site/productive-ui/apps/court-score/match.json'))
const sample={...template,matchId:'court-deuce',event:'Practice',points:[...'AB'.repeat(10)]}
;(async()=>{
 const b=await chromium.launch({headless:true,args:['--disable-gpu']})
 report.browser=b.version()
 const page=async (anchor='',width=320,height=480)=>{
 const p=await b.newPage({viewport:{width,height},isMobile:width<700,hasTouch:true,locale:'en-US'})
 p.setDefaultTimeout(3600)
 p.on('pageerror',e=>report.errors.push(e.message))
 await p.goto(ENTRY+anchor)
 await p.locator('#match').waitFor()
 await p.evaluate(()=>document.fonts.ready)
 if(anchor==='#deuce')await p.getByText('Back to match',{exact:true}).waitFor()
 return p}
 const check=async(p,step,want,screenshot=false)=>{
 const r=await p.evaluate(()=>{
 const all=s=>[...document.querySelectorAll(s)].map(e=>e.textContent.trim())
 return {url:location.href,top:scrollY,width:innerWidth,content:document.documentElement.scrollWidth,actionBottom:document.querySelector('#practice').getBoundingClientRect().bottom,height:innerHeight,bottom:document.querySelector('.point').getBoundingClientRect().bottom,active:document.activeElement.tagName,view:[all('#event')[0],all('.score').join('-'),all('.flag').join('/'),all('#phase')[0],all('#rallies')[0]],text:document.body.innerText,stored:localStorage.getItem('court-score:active')}
 })
 report.steps.push({step,...r}); console.log(step,r.view,r.top,r.bottom,r.height,r.stored)
 if(screenshot)await p.screenshot({path:out+'-'+step+'.png'})
 assert.equal(r.width,r.content);if(want){assert.deepEqual(r.view,want);assert.equal(r.top,0);assert(r.bottom<=r.height)};return r}
 const tap=async(p,k)=>await p.locator('.point').nth(k).tap()
 const download=async (p,sel,suffix,expected)=>{
 const wait=p.waitForEvent('download');await p.locator(sel).tap();const d=await wait,f=out+'-'+suffix+'.json';await d.saveAs(f)
 const record=JSON.parse(fs.readFileSync(f))
 report.steps.push({suffix,filename:d.suggestedFilename(),record})
 if(expected)assert.deepEqual(record,expected);return f
 }
 const open=async(p,f)=>{const wait=p.waitForEvent('filechooser');await p.getByRole('button',{name:'Open JSON'}).tap();await(await wait).setFiles(f);await p.locator('#readout').filter({hasText:'Match opened.'}).waitFor({state:'attached'})}
 const trial=['Practice','10-10','/Serving','Deuce','20 rallies · Last point: Léo Martins']
 const first=['Practice','11-10','Serving/','Game point','21 rallies · Last point: Maya Chen']
 const second=['Practice','0-0','Serving/','Best of 3','22 rallies · Last point: Maya Chen']
 const enter=async p=>{await p.getByRole('link',{name:'Try 10–10'}).tap();await p.getByText('Back to match',{exact:true}).waitFor()}
 try {
 const p=await page('#deuce');await p.waitForTimeout(360)
 await check(p,'deep-link',trial,true)
 await tap(p,0);await check(p,'next-server',first);await tap(p,0);await check(p,'game-two',second,true)
 const f=await download(p,'#download','handoff',{...sample,points:[...sample.points,'A','A']})
 const q=await page('',390,640);await open(q,f);await check(q,'recipient',second,true);await q.locator('#undo').tap();await check(q,'receiver-undo',first,true)
 await tap(q,1);await check(q,'alternate',['Practice','11-11','/Serving','Deuce','22 rallies · Last point: Léo Martins'])
 await download(q,'#download','alternate',{...sample,points:[...sample.points,'A','B']})
 const s=await page()
 await s.getByRole('button',{name:'New match'}).tap()
 await s.locator('[name=player1]').fill('Jo');await s.locator('[name=player2]').fill('Kai')
 await s.locator('[name=event]').fill('Club final');await s.locator('[name=table]').fill('8')
 await s.locator('[name=server]').selectOption('A');await s.getByRole('button',{name:'Start match'}).tap()
 await tap(s,1);await tap(s,1);await tap(s,0)
 const live=['Club final','1-2','/Serving','Best of 3','3 rallies · Last point: Jo']
 const liveState=await check(s,'live',live,true)
 await s.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await s.context().setOffline(true)
 await enter(s);await check(s,'offline-practice',trial,true)
 await tap(s,1)
 await s.locator('#practice').tap();await s.locator('#event').filter({hasText:'Club final'}).waitFor()
 await check(s,'return',live);await s.reload();await s.locator('#match').waitFor();const reload=await check(s,'reload',live);assert.equal(reload.stored,liveState.stored)
 const real=await download(s,'#download','club')
 const record=JSON.parse(fs.readFileSync(real));assert.equal(record.table,8);assert.equal(record.firstServer,'A');assert.deepEqual(record.points,['B','B','A'])
 await enter(s);await open(s,real);assert.equal(new URL(s.url()).hash,'')
 await s.reload();await s.locator('#match').waitFor();await check(s,'reopen-from-practice',live)
 const guide=await page('#handoff',320,480);await guide.waitForTimeout(400);await check(guide,'handoff-guide',null,true)
 const guideBox=await guide.locator('#handoff').boundingBox()
 assert(guideBox.y>=0 && guideBox.y<180, 'Guide y='+guideBox.y)
 const exampleExport=await download(guide,'[href="handoff.json"]','published',{...sample,points:[...sample.points,'A','A']})
 await guide.locator('[href="#live"]').tap();await open(guide,exampleExport);await check(guide,'published-export',second,true)
 await guide.locator('#undo').tap();await check(guide,'published-undo',first)
 const t=await page('#handoff',1440,900);await t.waitForTimeout(400);await check(t,'guide',null,true)
 const example=await download(t,'[href="deuce.json"]','input',sample)
 await download(t,'[href="match.json"]','original',template)
 await t.evaluate(()=>scrollTo(0,0));await open(t,example);await check(t,'manual-example',trial)
 await t.locator('#undo').tap();await check(t,'manual-undo',['Practice','10-9','Serving/','Game point','19 rallies · Last point: Maya Chen'])
 await t.locator('#practice').click();await t.getByText('Back to match',{exact:true}).waitFor();await check(t,'desktop-practice',trial,true)
 await t.locator('#new-match').click();await t.getByRole('button',{name:'Start match'}).click()
 await t.reload();await t.locator('#match').waitFor()
 await check(t,'new-from-practice',['Friendly match','0-0','Serving/','Best of 3','Best-of-three singles'])
 assert.deepEqual(report.errors,[]);report.passed=true
 } catch(e){console.error(e);report.failure=e.stack;process.exitCode=1}finally{fs.writeFileSync(out+'-practice.json',JSON.stringify(report,null,2));await b.close()}
})()
