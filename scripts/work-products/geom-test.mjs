import assert from 'node:assert/strict'
import {work,open,audit,download,done} from './helpers.mjs'
import {readFile} from 'node:fs/promises'
import vm from 'node:vm'
const G=vm.runInNewContext(await readFile('docs/apps/area-studio/model.js','utf8')+'\nGeometry')
const app='area-studio'
const saved=p=>p.evaluate(()=>{const book=JSON.parse(localStorage.getItem('area-studio.notebook'));return book.pages[book.index]})
const projected=(p,u,v)=>p.evaluate(([x,y])=>{const pos=new DOMPoint(x,y).matrixTransform(document.getElementById('board').getScreenCTM());return [pos.x,pos.y]},[u,v])
async function slide(p,start,end){
 const a=await projected(p,...start),b=await projected(p,...end)
 if(p.viewportSize().width>600){
  await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:9});await p.mouse.up()
 }else{
  const touch=await p.context().newCDPSession(p)
  const send=(type,point)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:point?[{x:point[0],y:point[1]}]:[]})
  await send('touchStart',a)
  for(let step=1;step<=8;step++){
   await send('touchMove',a.map((value,i)=>value+(b[i]-value)*step/8))
   await p.waitForTimeout(38)
  }
  await p.waitForTimeout(170)
  await send('touchEnd')
  await touch.detach()
  await p.waitForTimeout(400)
 }
}
async function print(p,w,kind){
 await p.evaluate(()=>{window.print=()=>{window.didPrint=true}})
 await p.click('#print');await p.click('#'+kind)
 assert(await p.evaluate(()=>window.didPrint))
 await p.pdf({path:work+'/'+kind+w+'.pdf',preferCSSPageSize:true,printBackground:true})
 await p.evaluate(()=>{window.didPrint=false})
}
try{
 for(const [w,h] of [[1440,900],[390,844],[320,568],[390,610]]){
  const p=await open(app,w,h)
  const name='area-'+w+'-'+h
  const tap=sel=>w>600?p.click(sel):p.tap(sel)
  await audit(p,name,'#workspace','#pieces button','h2')
  await slide(p,[1,1],[2,1]);assert.match(await p.textContent('#help'),/edge to edge/)
  if(w>600){
   await p.focus('#board')
   await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight')
   await p.keyboard.press('ArrowDown')
   await p.keyboard.press('Enter')
   for(let i=0;i<5;i++)await p.keyboard.press('ArrowDown')
   await p.keyboard.press('Enter')
  }else{
   await p.touchscreen.tap(...await projected(p,4,2));await p.touchscreen.tap(...await projected(p,4,7))
  }
  await p.waitForSelector('[data-piece="1"]')
  assert.deepEqual((await saved(p)).actions,[{kind:'cut',a:[4,2],b:[4,7]}])
  await slide(p,[3,6],[5,6])
  assert.match(await p.textContent('#help'),/overlap/)
  assert.equal((await saved(p)).actions.length,1)
  await tap('[data-dx="-1"]')
  await p.fill('#note','The height stays the same when I slide the triangle.')
  await p.evaluate(()=>{document.activeElement.blur();window.scrollTo(0,0)})
  await p.mouse.move(0,0)
  await audit(p,name+'-editing','#workspace','#pieces button','h2')
  await p.context().setOffline(true);await p.reload()
  assert.equal((await saved(p)).actions[1].dx,-1)
  await p.context().setOffline(false)
  await tap('#undo')
  assert.equal((await saved(p)).actions.length,1)
  if(w>600){
    await p.focus('#board')
    for(let i=0;i<7;i++)await p.keyboard.press('ArrowRight')
  }else await slide(p,[3,6],[10,6])
  assert.equal(await p.textContent('#result'),'Rectangle complete')
  assert.doesNotMatch(await p.textContent('#reply'),/35/)
  await p.fill('#guess','34');await tap('#answer button')
  assert.match(await p.textContent('#reply'),/Too small/)
  await p.fill('#guess','35');await tap('#answer button')
  assert.match(await p.textContent('#reply'),/7 × 5 = 35/)
  await tap('#files')
  const content=JSON.parse(await download(p,'#transfer','area.json'))
  const q=await open(app,w,h)
  await q.setInputFiles('#load',work+'/area.json')
  await q.waitForSelector('.win')
  assert.deepEqual(await saved(q),content)
  await q.click('#undo')
  assert.equal((await saved(q)).actions.length,1)
  await q.click('#reset');await q.click('#undo')
  assert.equal((await saved(q)).actions.length,1)
  if(w===1440){
   for(const kind of ['question','solution','student'])await print(p,w,kind)
   await p.selectOption('#task','1')
   await slide(p,[2,5],[6,5]);await p.click('#turn');await slide(p,[5,3],[9,6])
   assert.equal(await p.textContent('#result'),'Rectangle complete')
   await p.fill('#guess','24');await tap('#answer button')
   assert.match(await p.textContent('#reply'),/8 × 3 = 24/)
   await print(p,'-triangle','solution')
   await p.selectOption('#task','2')
   await slide(p,[3,4],[3,6]);await p.click('#cut');await slide(p,[9,4],[9,6])
   await p.click('[data-piece="1"]');await p.click('#turn');await slide(p,[2.7,4.3],[3.7,2.3])
   await p.click('[data-piece="2"]');await p.click('#turn');await slide(p,[9.3,4.3],[8.3,2.3])
   assert.equal(await p.textContent('#result'),'Rectangle complete')
   await p.fill('#guess','24');await tap('#answer button')
   assert.match(await p.textContent('#reply'),/6 × 4 = 24/)
   await print(p,'-trapezoid','solution')
   await p.selectOption('#task','0')
   assert.equal(await p.inputValue('#guess'),'35')
   await p.click('#reset');await slide(p,[1,7],[11,2])
   assert.equal((await saved(p)).actions.length,1)
   assert.equal(G.total(G.replay(await saved(p))),35)
  }
  console.log(name,'OK')
  await q.context().close();await p.context().close()
 }
}finally{await done()}
