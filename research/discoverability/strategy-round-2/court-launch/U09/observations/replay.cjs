const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const stage=process.argv[2],dir='observations/'+stage
const ENTRY=process.env.ENTRY,src=JSON.parse(fs.readFileSync('site/productive-ui/apps/court-score/match.json'))
const log={time:new Date(),entry:ENTRY,steps:[],errors:[]}
;(async()=>{
 const b=await chromium.launch({headless:true,args:['--disable-gpu']})
 log.browser=b.version()
 async function start(width,height,opts={}) {
 const p=await b.newPage({viewport:{width,height},hasTouch:width<600,isMobile:width<600,locale:'en-US',...opts})
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>log.errors.push(e.message))
 await p.goto(ENTRY)
 if(opts.javaScriptEnabled!==false)await p.locator('#match').waitFor()
 await p.evaluate(()=>document.fonts.ready);return p
 }
 async function snapshot(p,step,expected,screenshot=false){
 const s=await p.evaluate(()=>{
 const all=selector=>Array.from(document.querySelectorAll(selector),e=>e.textContent.trim())
 return {text:document.body.innerText,game:all('#game')[0],scores:all('.score').join('-'),phase:all('#phase')[0],flags:all('.flag').join('/'),won:all('.won'),names:all('.edit bdi'),history:all('#history [role=img]'),locked:[...document.querySelectorAll('.point')].every(e=>e.disabled),width:innerWidth,contentWidth:document.documentElement.scrollWidth,bottom:document.querySelector('#match').getBoundingClientRect().bottom,height:innerHeight}
 })
 log.steps.push({step,...s});console.log(step,s.game,s.scores,s.phase,s.flags,s.history,s.bottom,s.height)
 if(screenshot)await p.screenshot({path:dir+'-'+step+'.png'})
 assert.equal(s.width,s.contentWidth)
 if(expected)assert.deepEqual([s.game,s.scores,s.phase,s.flags,s.locked],expected)
 return s
 }
 const tap=async(p,seq)=>{for(const side of seq)await p.locator('.point').nth(side==='A'?0:1).tap()}
 async function save(p,id,expected){
 const wait=p.waitForEvent('download');await p.locator('#download').tap()
 const d=await wait,f=dir+'-'+id+'.json';await d.saveAs(f)
 const record=JSON.parse(fs.readFileSync(f))
 log.steps.push({step:'Save '+id,file:f,filename:d.suggestedFilename(),record})
 if(expected)assert.deepEqual(record,expected)
 return f
 }
 async function open(p,path){const pending=p.waitForEvent('filechooser');await p.locator('#open').tap();await (await pending).setFiles(path);await p.getByText(/Match opened\./).waitFor({state:'attached'})}
 try{
 const jsOff=await start(320,480,{javaScriptEnabled:false})
 log.initialText=await jsOff.locator('body').innerText()
 log.initialLinks=await jsOff.locator('a').evaluateAll(links=>links.map(a=>[a.innerText,a.href]))
 console.log(log.initialText,log.initialLinks)
 const desktop=await start(1440,900)
 await snapshot(desktop,'desktop',null,true)
 await desktop.locator('.point').first().focus();await desktop.keyboard.press('Enter');await desktop.keyboard.press('Space')
 await snapshot(desktop,'keyboard',['Game 1','2-0','Best of 3','Serving/',false])
 const p=await start(320,480)
 await snapshot(p,'phone',['Game 1','0-0','Best of 3','/Serving',false],true)
 const first='AB'.repeat(10)
 await tap(p,first)
 await snapshot(p,'deuce',['Game 1','10-10','Deuce','/Serving',false],true)
 await tap(p,'A')
 await snapshot(p,'advantage',['Game 1','11-10','Game point','Serving/',false])
 await tap(p,'A')
 await snapshot(p,'new-game',['Game 2','0-0','Best of 3','Serving/',false],true)
 await p.locator('.edit').first().tap();await p.locator('#name').fill('Maya Lin');await p.getByRole('button',{name:'Save name'}).tap()
 const expected=seq=>({...src,players:[{id:'A',name:'Maya Lin'},src.players[1]],points:[...seq]})
 const saved=await save(p,'transfer',expected(first+'AA'))
 const q=await start(390,640)
 await open(q,saved);await snapshot(q,'opened',['Game 2','0-0','Best of 3','Serving/',false],true)
 await q.locator('#undo').tap()
 const r=await snapshot(q,'undo-game',['Game 1','11-10','Game point','Serving/',false])
 assert.equal(r.names[0],'Maya Lin');assert.deepEqual(r.history,[])
 await save(q,'undo-game',expected(first+'A'))
 await tap(q,'A'+'B'.repeat(11))
 await snapshot(q,'decider',['Game 3','0-0','Best of 3','/Serving',false])
 await tap(q,first+'B')
 await snapshot(q,'match-point',['Game 3','10-11','Match point','Serving/',false])
 await tap(q,'B')
 const end=await snapshot(q,'final',['Game 3','10-12','Match complete','/Winner',true],true)
 assert.deepEqual(end.history,['12Game 110','0Game 211','10Game 312'])
 const full=first+'AA'+'B'.repeat(11)+first+'BB'
 const finished=await save(q,'finished',expected(full))
 const t=await start(320,480);await open(t,finished)
 await t.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await t.context().setOffline(true);await t.reload();await t.locator('#match').waitFor()
 await snapshot(t,'offline',['Game 3','10-12','Match complete','/Winner',true],true)
 await t.locator('#undo').tap()
 await snapshot(t,'undo-final',['Game 3','10-11','Match point','Serving/',false])
 await tap(t,'A')
 await snapshot(t,'change-result',['Game 3','11-11','Deuce','/Serving',false])
 await save(t,'changed',expected(full.slice(0,-1)+'A'))
 assert.deepEqual(log.errors,[]);log.passed=true
 }catch(e){console.error(e);log.failure=e.stack;process.exitCode=1}finally{fs.writeFileSync(dir+'-replay.json',JSON.stringify(log,null,2));await b.close()}
})()
