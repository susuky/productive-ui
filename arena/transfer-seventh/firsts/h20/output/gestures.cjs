const run=require('./run.cjs'),assert=require('node:assert/strict')
const label=process.argv[2]||'touch'
run(async({page,url})=>{
 let errors=0
 for(const width of [320,390,1440]){
 const p=await page(width),touch=width<500
 try{
 const cdp=await p.context().newCDPSession(p)
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('field-notes:v1')))
 const shot=name=>p.screenshot({path:'output/'+label+'-'+width+'-'+name+'.png'})
 const act=selector=>touch?p.locator(selector).tap():p.locator(selector).click()
 const current=async()=>{const s=await read(),r=s.regions.find(r=>r.id===s.workspace.selectedId);return [r.id,r.startMs,r.endMs,s.history.length]}
 async function drag(selector,dx,kind='up'){
  const b=await p.locator(selector).boundingBox()
  const x=b.x+b.width/2,y=b.y+b.height*.67
  const hit=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('[data-action]')?.id,[x,y])
  console.log('drag',selector,Math.round(x),Math.round(y),dx,'hit',hit)
  assert.equal('#'+hit,selector)
  if(touch){
   const event=(type,offset)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:offset===null?[]:[{x:x+offset,y,id:11,radiusX:4,radiusY:4,force:.65}]})
   await event('touchStart',0)
   for(let i=1;i<=7;i++)await event('touchMove',dx*i/7)
   await event(kind==='cancel'?'touchCancel':'touchEnd',null)
  }else{
   await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:7});await p.mouse.up()
  }
  await p.waitForTimeout(50)
 }
 await p.goto(url);await p.waitForSelector('article')
 console.log('viewport',await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,navigator.maxTouchPoints]))
 await act('article[data-id=R03] .row')
 await shot('selected')
 const start=await read()
 assert.deepEqual(await current(),['R03',9200,10500,0])
 const distance=touch?19:38
 await drag('#move',distance)
 const moved=await current();console.log('moved',moved);assert.equal(moved[3],1);assert(moved[1]>9200);assert.equal(moved[2]-moved[1],1300)
 await drag('#left',-distance)
 const left=await current();console.log('left',left);assert(left[1]<moved[1]);assert.equal(left[2],moved[2]);assert.equal(left[3],2)
 await drag('#right',distance)
 const right=await current();console.log('right',right);assert(right[2]>left[2]);assert.equal(right[1],left[1]);assert.equal(right[3],3)
 await shot('edited')
 const edited=await read()
 assert.deepEqual(edited.regions.filter(r=>r.id!=='R03'),start.regions.filter(r=>r.id!=='R03'))
 const currentWidth=(await p.locator('#selection').boundingBox()).width
 await drag('#right',-currentWidth-24)
 assert.deepEqual(await current(),right)
 if(touch){await drag('#left',13,'cancel');assert.deepEqual(await current(),right)}
 await p.reload();await p.waitForSelector('article')
 assert.deepEqual(await current(),right)
 await act('#undo');assert.deepEqual(await current(),left)
 await act('#redo');assert.deepEqual(await current(),right)
 await act('#preview')
 await p.waitForFunction(()=>!document.querySelector('audio').paused)
 const play=await p.locator('audio').evaluate(a=>a.currentTime)
 assert(Math.abs(play-right[1]/1000)<.3)
 await p.waitForFunction(()=>document.querySelector('audio').paused)
 const stop=await p.locator('audio').evaluate(a=>a.currentTime)
 assert(Math.abs(stop-right[2]/1000)<.02)
 console.log('preview seconds',play,stop)
 await act('#play');await p.waitForTimeout(230)
 const full=await p.locator('audio').evaluate(a=>a.currentTime)
 assert(full>stop+.10);await act('#play')
 console.log('full recording continued to',full)
 await act('#edit')
 await p.locator('#start').fill('10002');await p.locator('#end').fill('10001');await act('button[type=submit]')
 assert(await p.locator('#error').innerText());assert.deepEqual(await current(),right)
 await p.locator('#start').fill('4000');await p.locator('#end').fill('5501');await act('button[type=submit]')
 assert.deepEqual(await current(),['R03',4000,5501,4])
 await shot('overlap')
 await act('article[data-id=R02] .row')
 assert.deepEqual(await current(),['R02',4200,6100,4])
 console.log(width,'passed')
 }catch(err){console.error(width,'failed',err);errors++;await p.screenshot({path:'output/'+label+'-'+width+'-failure.png'})}
 finally{await p.context().close()}
 }
 process.exitCode=errors?1:0
})
