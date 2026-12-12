const {chromium}=require("playwright")
const assert=require('node:assert/strict'),fs=require('node:fs')
const step=process.argv[2],dir='evidence/'+step+'-'
const url='http://127.0.0.1:45687/productive-ui/apps/court-score/'
const seed=require('../site/productive-ui/apps/court-score/match.json')
const results={time:new Date().toISOString(),url,step,events:[],errors:[]}
;(async()=>{
const browser=await chromium.launch({headless:true,args:['--disable-gpu']})
results.browser=browser.version()
const mobile=async(width=390,height=640)=>{
 const context=await browser.newContext({viewport:{width,height},isMobile:width<700,hasTouch:width<700,locale:'en-US'})
 const page=await context.newPage()
 page.setDefaultTimeout(4800)
 page.on('pageerror',e=>results.errors.push(e.message))
 const res=await page.goto(url)
 assert.equal(res.status(),200)
 await page.waitForSelector('#match:visible')
 await page.evaluate(()=>document.fonts.ready)
 return page
}
const snap=async(p,name,score,phase,flags,history)=>{
 let s=await p.evaluate(()=>{
  const texts=sel=>Array.from(document.querySelectorAll(sel),e=>e.textContent)
  const ctrl=document.querySelector('.point').getBoundingClientRect()
  const r=document.querySelector('#history').getBoundingClientRect()
  return {game:document.querySelector('#game').textContent,phase:document.querySelector('#phase').textContent,
    names:texts('.edit bdi'),points:texts('.score').join('-'),flags:texts('.flag'),won:texts('.won'),history:[...document.querySelectorAll('.result')].map(e=>e.getAttribute('aria-label')),
    disabled:[...document.querySelectorAll('.point')].map(e=>e.disabled),width:innerWidth,height:innerHeight,docWidth:document.documentElement.scrollWidth,
    cards:[ctrl.x,ctrl.y,ctrl.width,ctrl.height],historyBottom:r.bottom}
 })
 results.events.push({name,...s})
 console.log(name,s.points,s.phase,s.flags,s.docWidth,s.height,s.historyBottom)
 assert.equal(s.docWidth,s.width)
 assert.equal(s.points,score)
 assert.equal(s.phase,phase)
 assert.deepEqual(s.flags,flags)
 assert.equal(s.history.length,history)
 assert.deepEqual(s.disabled,[phase==='Match complete',phase==='Match complete'])
 return s
}
const play=async(p,pattern)=>{
 for(const id of pattern)await p.locator('.point').nth(id==='A'?0:1).tap()
}
const save=async(p,name)=>{
 const pending=p.waitForEvent('download')
 await p.locator('#download').tap()
 const dl=await pending
 await dl.saveAs(dir+name+'.json')
 const data=JSON.parse(fs.readFileSync(dir+name+'.json'))
 assert.equal(dl.suggestedFilename(),data.matchId+'.json')
 return data
}
const open=async(p,name)=>{
 const pending=p.waitForEvent('filechooser')
 await p.locator('#open').tap()
 const fc=await pending
 await fc.setFiles(dir+name+'.json')
 await p.waitForFunction(()=>document.querySelector('#readout').textContent.includes('Match opened.'))
}
const serveA=['Serving',''], serveB=['','Serving'],win=['Winner','']
try{
const p=await mobile()
await snap(p,'seed','0-0','Best of 3',serveB,0)
await p.screenshot({path:dir+'phone.jpg',type:'jpeg'})
await play(p,'AB')
await snap(p,'two rallies','1-1','Best of 3',serveA,0)
await play(p,'AB'.repeat(9))
await snap(p,'deuce','10-10','Deuce',serveB,0)
await play(p,'A')
await snap(p,'game point','11-10','Game point',serveA,0)
await play(p,'A')
await snap(p,'next game','0-0','Best of 3',serveA,1)
await p.locator('#undo').tap()
await snap(p,'undo game','11-10','Game point',serveA,0)
await play(p,'A'+'B'.repeat(11))
await snap(p,'decider','0-0','Best of 3',serveB,2)
await play(p,'AB'.repeat(10))
await snap(p,'third game deuce','10-10','Deuce',serveB,2)
const deuce=await save(p,'deuce')
const pattern='AB'.repeat(10)+'AA'+'B'.repeat(11)+'AB'.repeat(10)
assert.deepEqual(deuce,{...seed,points:[...pattern]})
await play(p,'A')
await snap(p,'match point','11-10','Match point',serveA,2)
const handoff=await save(p,'handoff')
assert.deepEqual(handoff,{...seed,points:[...pattern,'A']})
const other=await mobile(320,480)
await open(other,'handoff')
await snap(other,'phone B','11-10','Match point',serveA,2)
assert.deepEqual(await save(other,'roundtrip'),handoff)
await other.locator('#undo').tap()
await snap(other,'undo on phone B','10-10','Deuce',serveB,2)
await other.locator('.edit').first().tap()
await other.locator('#name').fill('Maya Lin')
await other.locator('#edit-dialog button[type=submit]').tap()
await play(other,'AA')
const done=await snap(other,'winner locked','12-10','Match complete',win,3)
assert.deepEqual(done.won,['2 games won','1 game won'])
assert.deepEqual(done.history,['Game 1 final. Maya Lin 12, Léo Martins 10','Game 2 final. Maya Lin 0, Léo Martins 11','Game 3 final. Maya Lin 12, Léo Martins 10'])
await other.screenshot({path:dir+'short.jpg',type:'jpeg'})
await other.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
await other.context().setOffline(true)
await other.reload()
await other.waitForSelector('#match:visible')
await snap(other,'offline reload','12-10','Match complete',win,3)
await other.locator('#undo').tap()
const undone=await snap(other,'undo after reload','11-10','Match point',serveA,2)
assert.equal(undone.names[0],'Maya Lin')
const exported=await save(other,'undo')
assert.deepEqual(exported,{...handoff,players:[{id:'A',name:'Maya Lin'},seed.players[1]]})
await play(other,'A')
await snap(other,'offline finish','12-10','Match complete',win,3)
const desktop=await mobile(1440,900)
await desktop.screenshot({path:dir+'desktop.jpg',type:'jpeg'})
await desktop.locator('#new-match').click()
await desktop.locator('[name=player1]').fill('Jan')
await desktop.locator('[name=player2]').fill('Kim')
await desktop.locator('[name=table]').fill('7')
await desktop.locator('[name=event]').fill('Club singles')
await desktop.locator('[name=server]').selectOption('A')
await desktop.locator('#new-form button[type=submit]').click()
await desktop.keyboard.press('Enter')
await desktop.keyboard.press('Space')
await desktop.reload()
await desktop.waitForSelector('#match:visible')
const custom=await snap(desktop,'new, Enter, Space, reload','2-0','Best of 3',serveB,0)
assert.deepEqual(custom.names,['Jan','Kim'])
assert.equal(await desktop.locator('#table').textContent(),'Table 7')
assert.equal(await desktop.locator('#event').textContent(),'Club singles')
assert.deepEqual(results.errors,[])
results.passed=true
}catch(e){results.error=e.stack;console.error(e);process.exitCode=1}finally{
await browser.close()
fs.writeFileSync(dir+'replay.json',JSON.stringify(results,null,2))
}
})()

