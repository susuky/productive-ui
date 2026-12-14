const {run,fs,assert,get}=require('./kit.cjs')
const tag=process.argv[2]
run(async newPage=>{
 for(const width of [320,390,1440]){
  const p=await newPage(width), mobile=width<500
  const cd=await p.context().newCDPSession(p), click=sel=>p.locator(sel)[mobile?'tap':'click']()
  await p.evaluate(()=>{
   window.gestures=[];document.addEventListener('click',e=>window.gestures.push({event:'click',node:e.target.outerHTML.slice(0,150)}),true)
   for (const type of ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend']) {
    document.addEventListener(type,e=>{window.gestures.push({type,id:e.target.dataset.id||e.target.id,device:e.pointerType,trusted:e.isTrusted,x:e.clientX})})
   }
  })
  await click('article[data-id=R03] .name')
  await p.waitForTimeout(200)
  assert.equal(await p.locator('.marker[aria-pressed=true]').textContent(),'R03')
  const box0=await p.locator('#plot').boundingBox()
  const query=async()=>{let d=await get(p);let r=d.regions.find(v=>v.id==='R03');return [r.startMs,r.endMs,d.history.length]}
  async function gesture(sel,dx,save=false,cancel=false){
   const b=await p.locator(sel).boundingBox()
   const {x,y}={x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}
   const at=await p.evaluate(({x,y})=>document.elementFromPoint(x,y).id,{x,y})
   assert.equal('#'+at,sel)
   const start=await query()
   const act=(type,t)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:t===null?[]:[{x:x+t,y,id:1,radiusX:4,radiusY:4}]})
   if(mobile)await act('touchStart',0)
   else {await p.mouse.move(x,y);await p.mouse.down()}
   for(let i=1;i<=6;i++) {
     if(mobile)await act('touchMove',Math.round(dx*i/6))
     else await p.mouse.move(Math.round(x+dx*i/6),y)
   }
   assert.deepEqual(await query(),start)
   if(save)await p.screenshot({path:'output/'+tag+'-drag-'+width+'.png'})
   if(mobile)await act(cancel?'touchCancel':'touchEnd',null)
   else {if(cancel)await p.keyboard.press('Escape');await p.mouse.up()}
   await p.waitForTimeout(80)
   const end=await query()
   console.log(width,sel,dx,start,'->',end,cancel?'cancelled':'')
   const box1=await p.locator('#plot').boundingBox()
   assert.equal(box0.y,box1.y)
   return end
  }
  const data=await get(p), movement=mobile?24:112
  const shift=Math.round(movement/box0.width*20000)
  assert.deepEqual(await gesture('#move',movement,true),[9200+shift,10500+shift,1])
  const delta=Math.round(12/box0.width*20000)
  assert.deepEqual(await gesture('#left',-12),[9200+shift-delta,10500+shift,2])
  const range=[9200+shift-delta,10500+shift+delta,3]
  assert.deepEqual(await gesture('#right',12),range)
  assert.deepEqual(await gesture('#left',mobile?60:150),range)
  assert.deepEqual(await gesture('#right',mobile?-60:-150),range)
  assert.deepEqual(await gesture('#move',-15,false,true),range)
  const overlap=Math.round((5150-(range[0]+range[1])/2)/20000*box0.width)
  const overlapped=await gesture('#move',overlap)
  assert.equal(overlapped[2],4)
  assert.equal(overlapped[1]-overlapped[0],range[1]-range[0])
  assert(overlapped[0]<6100 && overlapped[1]>4200)
  await p.waitForTimeout(700)
  await p.screenshot({path:'output/'+tag+'-overlap-'+width+'.png'})
  console.log('boxes',await p.locator('.marker').evaluateAll(els=>els.map(n=>[n.textContent,n.getBoundingClientRect().x,n.getBoundingClientRect().y])))
  await click('.marker[data-id=R02]')
  await p.waitForTimeout(700)
  console.log('click',await p.evaluate(()=>[location.href,window.gestures.slice(-8),document.activeElement.outerHTML.slice(0,200)]))
  assert.equal(await p.locator('article.current').getAttribute('data-id'),'R02')
  await click('.marker[data-id=R03]'); await p.waitForTimeout(700)
  assert.equal(await p.locator('article.current').getAttribute('data-id'),'R03')
  const log=await p.evaluate(()=>window.gestures)
  fs.writeFileSync('output/'+tag+'-events-'+width+'.json',JSON.stringify(log,null,2))
  if(mobile)assert(log.some(e=>e.type==='touchmove'&&e.trusted))
  await p.reload();await p.waitForSelector('article')
  assert.equal(await p.locator('article.current').getAttribute('data-id'),'R03')
  await click('#undo')
  assert.deepEqual(await query(),range)
  await click('#undo');await click('#undo');await click('#undo')
  assert.deepEqual(data,await get(p))
  console.log(width,'gestures passed, including overlap, cancellation, invalid crossings, reload, undo')
  await p.context().close()
 }
})
