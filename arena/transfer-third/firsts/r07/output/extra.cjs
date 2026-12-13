const fs=require('node:fs')
const assert=require('node:assert/strict')
const run=require('./runner.cjs')
const l=process.argv[2]||'extended'
run(async({create,base})=>{
 const page=await create(320,480)
 const original=JSON.parse(fs.readFileSync('input/samples/evening-shift.json'))
 original.rooms[1].name='002'
 original.rooms[1].note='  多行\r\nA + B\n🌿  '
 original.rooms[1].privateField='備品'
 original.rooms.push({id:'aa1',floor:'B1',name:'002',status:'完成',note:'另一個房間'})
 original.selectedId='f2-202'
 original.filters={floor:'3F',status:'完成'}
 original.shift='晚班'
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('room-ledger/v1')))
 const put=async work=>{
   await page.setInputFiles('#file',{name:'work.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(work))})
   await page.waitForFunction(id=>JSON.parse(localStorage.getItem('room-ledger/v1'))?.selectedId===id,work.selectedId)
 }
 await page.goto(base+'site/')
 await put(original)
 assert.deepEqual(await read(),original)
 await page.tap('#save')
 assert.deepEqual(await read(),original)
 await page.tap('input[value="待修"]')
 await page.tap('#save')
 const x=structuredClone(original)
 x.rooms[1].status='待修'
 x.undo={id:'f2-202',note:x.rooms[1].note,status:'待檢'}
 assert.deepEqual(await read(),x)
 await page.tap('#undo')
 x.rooms[1].status='待檢';x.undo=null
 assert.deepEqual(await read(),x)
 assert.equal(await page.inputValue('#note'),'  多行\nA + B\n🌿  ')
 await page.tap('#next')
 assert.equal((await read()).selectedId,'f3-302')
 await page.selectOption('#floor','all')
 await page.selectOption('#filter','all')
 await page.locator('[data-room=aa1]').tap()
 assert.equal((await read()).selectedId,'aa1')
 assert.equal(await page.inputValue('#note'),'另一個房間')
 console.log('PASS 15 rooms, out-of-filter 002, distinct floor, CRLF, Unicode, extra fields and Undo')
 const results=[]
 for (const [width,height] of [[320,480],[360,640],[375,667],[390,844],[414,896],[510,640],[540,720],[768,1024],[850,720],[1024,720],[1280,768],[1440,900]]) {
   await page.setViewportSize({width,height})
   const stats=await page.evaluate(()=>{
     const doc=document.documentElement
     const keys=['room','status','note','prev','save','next','filter','floor','undo']
     const failures=keys.filter(id=>{
       const r=document.getElementById(id).getBoundingClientRect()
       return r.left<0||r.right>innerWidth||r.width<44 || r.height<44
     })
     const status=document.querySelector('.waiting')
     const r=status.getBoundingClientRect()
     return {width:innerWidth,height:innerHeight,overflow:doc.scrollWidth-doc.clientWidth,failures,
       statusCorners:[[4,4],[r.width-4,4],[4,r.height-4],[r.width-4,r.height-4]].every(([x,y])=>document.elementFromPoint(r.x+x,r.y+y)===status.querySelector('input'))}
   })
   results.push(stats)
   assert.equal(stats.overflow,0);assert.equal(stats.failures.length,0)
   assert.equal(stats.statusCorners,true)
 }
 fs.writeFileSync('output/'+l+'-widths.json',JSON.stringify(results,null,2))
 console.log('PASS 12 widths from 320px to 1440px, input corners and 44px controls')
 await page.setViewportSize({width:320,height:480})
 await page.goto(base+'site/')
 await put({...original,selectedId:null,undo:null})
 assert.equal(await page.isVisible('#details'),false)
 await page.locator('[data-room="f3-303"]').tap()
 assert.equal((await read()).selectedId,'f3-303')
 console.log('PASS null selectedId + positive filter results resume')
})
