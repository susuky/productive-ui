const {run, assert, load, shot, state, sample, urlPath} = require('./browser.cjs')
const fs=require('node:fs')
const phase=process.argv[2]
run(async pageFor=>{
  const p=await pageFor(320,480)
  const spaces=' \t\r\n請檢查浴室\r\n巡房者 ☕  '
  const work={
    format:'room-ledger/v1',
    rooms:Array.from({length:48},(_,i)=>({
      id:'room. '+(147-i)+' / 空間',
      floor:['B1','5F','7F','10F'][Math.floor(i/12)],
      name:i%12===11?'交誼廳':String(i%12+1).padStart(3,'0'),
      status:['待檢','完成','待修'][i%3],
      note:i===47?spaces:'房務紀錄 '+i
    })),
    selectedId:'room. 100 / 空間', filters:{floor:'all',status:'all'},
    undo:{id:'room. 140 / 空間',status:'完成',note:' 窗簾與房卡 '}
  }
  function upload() {
    return {name:'handoff-extra.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(work))}
  }
  await load(p,upload())
  assert.deepEqual(await state(p),work)
  assert.equal(await p.textContent('#room'),'10F 交誼廳')
  await shot(p,phase+'-custom')
  await p.getByRole('radio',{name:'完成'}).tap()
  await p.tap('#save')
  const after=await state(p)
  assert.equal(after.rooms[47].note,spaces)
  assert.equal(after.undo.note,spaces)
  assert.equal(after.rooms[47].status,'完成')
  assert.deepEqual(after.rooms.slice(0,-1),work.rooms.slice(0,-1))
  const [d]=await Promise.all([p.waitForEvent('download'),p.tap('#export')])
  const dest='output/'+phase+'-custom.json'
  await d.saveAs(dest)
  assert.deepEqual(JSON.parse(fs.readFileSync(dest,'utf8')),after)
  await p.tap('#next')
  assert.equal(await p.textContent('#room'),'B1 001')
  await p.tap('#undo')
  assert.equal(await p.textContent('#room'),'10F 交誼廳')
  assert.deepEqual((await state(p)).rooms,work.rooms)
  console.log('PASS 48 rooms on four floors, custom IDs, preserved CRLF and spaces after status-only change, export, ID-matched undo and 001 wrap.')
  await p.fill('#note','臨時記錄')
  p.once('dialog',dlg=>dlg.dismiss())
  await p.selectOption('#floor','5F')
  assert.equal(await p.inputValue('#floor'),'all')
  assert.equal(await p.inputValue('#note'),'臨時記錄')
  assert.equal((await state(p)).selectedId,work.selectedId)
  p.once('dialog',dlg=>dlg.accept())
  await p.selectOption('#floor','5F')
  assert.equal(await p.textContent('#room'),'5F 001')
  assert.equal((await state(p)).selectedId,work.rooms[12].id)
  await p.reload()
  assert.equal(await p.textContent('#room'),'5F 001')
  const before=await state(p)
  await p.locator('#file').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"format":"v0"}')})
  await p.waitForFunction(()=>document.getElementById('message').textContent.includes('請選擇'))
  assert.deepEqual(await state(p),before)
  console.log('PASS cancel discard preserved draft, floor and selection, accept changed floor, reload retained position and wrong-format rejection kept the register.')
  await load(p)
  for (const [width,height] of [[320,480],[320,568],[360,640],[375,667],[390,844],[412,915],[768,1024],[568,320],[667,375],[844,390]]) {
    await p.setViewportSize({width,height})
    await p.reload()
    await p.evaluate(()=>document.fonts.ready)
    if(width>height) await shot(p,phase+'-landscape-'+width)
    const view=await p.evaluate(()=>{
      const controls=['#open','#export','#undo','#floor','#filter','#room','.choices label:has(input:checked)','#note','#prev','#save','#next','.row[aria-pressed="true"]']
      return controls.map(selector=>{
        const el=document.querySelector(selector)
        const {x,y,width,height,bottom,right}=el.getBoundingClientRect()
        const hit=document.elementFromPoint(x+width/2,y+height/2)
        return {selector,visible:x>=0&&y>=0&&bottom<=innerHeight+1&&right<=innerWidth+1,hit:el.contains(hit),width,height}
      })
    })
    for (const r of view) {
      assert.ok(r.hit&&r.visible,JSON.stringify([width,height,r]))
      if(r.selector!=='#room')assert.ok(r.height>=44&&r.width>=44,JSON.stringify([width,height,r]))
    }
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||window.scrollY>0),false)
    assert.equal(await p.textContent('#room'),'3F 交誼廳')
    assert.ok(await p.getByRole('radio',{name:'待檢'}).isChecked())
    assert.equal(await p.inputValue('#note'),sample.rooms.at(-1).note)
    console.log('PASS',width,height,'selected room, note and controls visible and reachable, 44px touch targets; no page overflow')
  }
  await p.close()
}).catch(err=>{console.error(err);process.exitCode=1})
