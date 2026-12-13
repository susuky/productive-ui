const {run,read,receive,download,shot,sample,assert,fs}=require('./harness.cjs')
const {enlargeText,restoreText}=require('../guide/scripts/text-enlargement.mjs')
const {auditInterface}=require('../guide/scripts/audit-interface.mjs')
const {AxeBuilder}=require('@axe-core/playwright')
const checks=[]
run(async({page})=>{
 const p=await page(320,480)
 await receive(p)
 for(const [w,h] of [[320,480],[320,568],[360,640],[375,667],[390,844],[430,932],[768,1024],[1024,768],[1440,900]]){
  await p.setViewportSize({width:w,height:h})
  const metrics=await p.evaluate(()=>{const dims=s=>{
    const {left,top,right,bottom}=document.querySelector(s).getBoundingClientRect()
    return {left,top,right,bottom}
   }
   return {scroll:scrollY,doc:document.documentElement.scrollWidth,room:dims('#room'),note:dims('#note'),save:dims('#save'),next:dims('#next'),filter:dims('#filter'),selected:dims('.pick[aria-pressed=true]'),noteHeight:document.querySelector('#note').clientHeight,
   noteScroll:document.querySelector('#note').scrollHeight}
  })
  checks.push({w,h,metrics})
  console.log(w,h,metrics.doc,metrics.next.bottom,metrics.selected.bottom,metrics.noteScroll,metrics.noteHeight)
  assert.ok(metrics.doc===w&&metrics.next.bottom<=h&&metrics.scroll===0&&metrics.noteScroll<=metrics.noteHeight)
 }
 await p.setViewportSize({width:320,height:568})
 await p.locator('#floor').selectOption('all')
 for(const scale of [2,{factor:2,includeRoot:false}]){
  await p.evaluate(enlargeText,scale)
  await shot(p,'enlarged-'+(scale===2?'root':'fixed'),true)
  const audit=await p.evaluate(auditInterface), bottom=await p.locator('#next').evaluate(el=>el.getBoundingClientRect().bottom)
  const ax=(await new AxeBuilder({page:p}).analyze()).violations.map(v=>v.id)
  checks.push({scale,audit,bottom,ax})
  console.log(scale,audit.findings,bottom,ax)
  await p.evaluate(restoreText)
 }
 const work=structuredClone(sample)
 work.rooms.push({id:'b1L',floor:'B1',name:'交誼廳',status:'待檢',note:'\n 所有桌面　\r\n 已清潔 \n'})
 work.rooms.push({id:'b1s',floor:'B1',name:'001',status:'完成',note:'  前後空白  '})
 work.selectedId='b1L'
 work.filters={floor:'B1',status:'待檢'}
 fs.writeFileSync('output/extra-floor.json',JSON.stringify(work,null,2))
 await receive(p,'output/extra-floor.json')
 assert.deepEqual(await read(p),work)
 await shot(p,'extra-floor')
 await p.locator('#save').tap()
 assert.deepEqual(await read(p),work)
 await p.locator('label[data-state="待修"]').tap()
 await p.locator('#save').tap()
 const file=await download(p,'extra-transfer')
 assert.equal(file.rooms[14].note,work.rooms[14].note)
 assert.equal(file.rooms[14].status,'待修')
 assert.deepEqual(file.rooms.slice(0,14),sample.rooms)
 assert.deepEqual(file.rooms[15],work.rooms[15])
 assert.equal(file.selectedId,'b1L')
 const other=await page(1366,768,'input/')
 await receive(other,'output/extra-transfer.json')
 await other.locator('#undo').click()
 assert.deepEqual(await read(other),{...work,undo:null})
 checks.push({extraFloor:'16 rooms, CRLF, leading newline, third lounge, room 001 and legacy undo passed'})
 const blank={...sample,selectedId:null,undo:null}
 fs.writeFileSync('output/none.json',JSON.stringify(blank,null,2))
 await p.locator('#file').setInputFiles('output/none.json')
 await p.locator('#details').waitFor({state:'hidden'})
 assert.deepEqual(await read(p),blank)
 assert.deepEqual(await download(p,'none-received'),blank)
 await p.getByRole('button',{name:/選取 3F 交誼廳/}).tap()
 assert.equal((await read(p)).selectedId,'f3-lounge')
 checks.push({noSelection:'null round-trip and next selection passed'})
 fs.writeFileSync('output/edge.json',JSON.stringify(checks,null,2))
})
