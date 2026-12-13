const phase=process.argv[2]||'edges'
const assert=require('node:assert/strict')
require('./with-browser.cjs')(async({page,fs,url})=>{
 const p=await page(320,568)
 const work=JSON.parse(fs.readFileSync('input/samples/evening-shift.json'))
 const results=[]
 async function state(label) {
  return await p.evaluate(label=>{
   const b=s=>document.querySelector(s)?.getBoundingClientRect()
   const w=innerWidth,h=innerHeight
   return {label,w,h,doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],y:scrollY,save:b('#save').y,next:b('#next').height,room:b('#room').y,board:b('#board').height,selected:b('.pick[aria-pressed=true]')?.y,visible:document.elementFromPoint(b('#save').x+2,b('#save').y+20)?.id==='save',button:document.querySelector('#next').textContent}
  },label)
 }
 for(const [width,height] of [[320,480],[320,568],[360,640],[375,667],[390,844],[393,852],[412,915],[430,932],[768,1024],[840,812],[841,750],[1024,768],[1280,720]]){
  await p.setViewportSize({width,height})
  await p.evaluate(work=>localStorage.setItem('room-ledger/v1',JSON.stringify(work)),work)
  await p.reload()
  const first=await state('cold')
  await p.tap('#previous')
  const second=await state('before lounge')
  await p.fill('#note','文字')
  const third=await state('before save+next')
  await p.tap('#next')
  const fourth=await state('after save+next')
  results.push(first,second,third,fourth)
  console.log(width,height,[first,second,third,fourth].map(v=>v.save.toFixed(0)),first.doc,second.doc)
 }
 fs.writeFileSync('output/'+phase+'.json',JSON.stringify(results,null,2))
 await p.setViewportSize({width:320,height:568})
 await p.locator('#note').focus()
 await p.setViewportSize({width:320,height:298})
 await p.waitForTimeout(120)
 await p.screenshot({path:'output/'+phase+'-keyboard.png'})
 console.log('keyboard',await state('keyboard'))
 await p.setViewportSize({width:320,height:568})
 await p.waitForTimeout(120)
 await p.screenshot({path:'output/'+phase+'-restored.png'})
 console.log('after keyboard',await state('restored'))
 await p.evaluate(work=>{
  work.filters={floor:'3F',status:'待檢'}
  work.selectedId='f3-lounge'
  work.rooms.forEach(r=>r.status='完成')
  localStorage.setItem('room-ledger/v1',JSON.stringify(work))
 },work)
 await p.reload()
 await p.screenshot({path:'output/'+phase+'-empty.png'})
 await p.selectOption('#floor','2F')
 assert.equal((await p.locator('.pick').count()),0)
 await p.screenshot({path:'output/'+phase+'-null.png'})
 await p.tap('#undo')
 assert.equal(await p.textContent('#room'),'3F 303')
 assert.equal(await p.inputValue('#note'),'補水')
 assert.equal(await p.inputValue('#floor'),'2F')
 console.log('null and undo out of scope OK')
 const d=await page(1300,768,'input')
 await d.setInputFiles('#file','input/samples/evening-shift.json')
 await d.waitForFunction(()=>document.getElementById('message').innerText.startsWith('已匯入'))
 await d.goto(url+'site/')
 assert.deepEqual(await d.evaluate(()=>JSON.parse(localStorage.getItem('room-ledger/v1'))),work)
 assert.equal(await d.textContent('#room'),'3F 交誼廳')
 assert.equal(await d.inputValue('#note'),work.rooms.at(-1).note)
 console.log('legacy localStorage open OK')
 await d.screenshot({path:'output/'+phase+'-migrated.png'})
 const cdp=await d.context().newCDPSession(d)
 await cdp.send('DOM.enable');await cdp.send('CSS.enable')
 const {root}=await cdp.send('DOM.getDocument')
 for(const selector of ['.name','h1','#note','.states label']){
   const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector})
   const data=await cdp.send('CSS.getPlatformFontsForNode',{nodeId})
   console.log(selector,data.fonts.map(f=>f.familyName))
 }
})
