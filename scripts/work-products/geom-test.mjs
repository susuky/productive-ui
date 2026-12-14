import assert from 'node:assert/strict'
import {work,open,audit,download,done} from './helpers.mjs'
import {readFile,writeFile} from 'node:fs/promises'
import vm from 'node:vm'
const G=vm.runInNewContext(await readFile('docs/apps/area-studio/model.js','utf8')+'\nGeometry')
const app='area-studio'
const cancelOnly=process.argv.includes('--cancel-drag')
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
async function cancelDrag(){
 const p=await open(app)
 const state=async()=>({
  page:await saved(p),
  polygons:await p.locator('#board polygon').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('points'))),
  result:await p.textContent('#result')
 })
 try{
  await slide(p,[4,2],[4,7])
  const before=await state()
  assert.equal(before.page.actions.length,1)
  const a=await projected(p,2.6,6.2),b=await projected(p,9.6,6.2)
  await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:8})
  const dragging=await state()
  assert.notDeepEqual(dragging.polygons,before.polygons,'The held drag must preview a real displacement.')
  await p.keyboard.press('Escape')
  const afterEscape=await state()
  assert.deepEqual(afterEscape,before,'Escape must restore the saved pieces while the pointer is still held.')
  await p.screenshot({path:work+'/area-cancel-held.png'})
  await p.mouse.up()
  const afterRelease=await state()
  assert.deepEqual(afterRelease,before,'Releasing after Escape must not save a movement.')
  await p.screenshot({path:work+'/area-cancel-released.png'})
  await slide(p,[2.6,6.2],[9.6,6.2])
  const moved=await state()
  assert.deepEqual(moved.page.actions,[...before.page.actions,{kind:'move',id:1,dx:7,dy:0}])
  assert.equal(moved.result,'Rectangle complete')
  await p.screenshot({path:work+'/area-cancel-next-move.png'})
  await p.reload()
  const reopened=await state()
  assert.deepEqual(reopened,moved,'The next normal drag must save and reopen.')
  await writeFile(work+'/area-cancel-results.json',JSON.stringify({before,dragging,afterEscape,afterRelease,moved,reopened},null,2))
  console.log('area held drag Escape, release without save, next drag and reload OK')
 }finally{await p.context().close()}
}
async function cutInteractions(){
 const results={}
 {
  const p=await open(app)
  try{
   await p.mouse.click(...await projected(p,4,2))
   assert.match(await p.textContent('#help'),/Choose the other end/)
   await p.click('#reset')
   assert.doesNotMatch(await p.textContent('#help'),/Choose the other end/)
   await p.mouse.click(...await projected(p,4,7))
   assert.equal(await p.textContent('#summary'),'My steps (0)','After Reset, one point starts a new cut.')
   await p.mouse.click(...await projected(p,4,2))
   assert.equal((await saved(p)).actions.length,1)
   await slide(p,[2.6,6.2],[9.6,6.2])
   assert.equal(await p.textContent('#result'),'Rectangle complete')
   results.reset={page:await saved(p),help:await p.textContent('#help')}
  }finally{await p.context().close()}
 }
 {
  const p=await open(app)
  try{
   const a=await projected(p,4,2),b=await projected(p,4,7)
   await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:8})
   await p.keyboard.press('Enter')
   const committed=await saved(p)
   assert.equal(committed.actions.length,1)
   assert.equal(committed.mode,'move')
   await p.mouse.up()
   assert.deepEqual(await saved(p),committed)
   assert.doesNotMatch(await p.textContent('#help'),/Choose the other end/)
   await slide(p,[2.6,6.2],[9.6,6.2])
   assert.equal(await p.textContent('#result'),'Rectangle complete')
   results.enter={page:await saved(p),help:await p.textContent('#help')}
  }finally{await p.context().close()}
 }
 {
  const p=await open(app)
  try{
   await slide(p,[4,2],[4,7])
   const a=await projected(p,2.6,6.2),b=await projected(p,2.6,7.2)
   const polygons=()=>p.locator('#board polygon').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('points')))
   await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:8})
   const preview=await polygons()
   await p.keyboard.press('ArrowDown')
   const committed=await saved(p)
   assert.deepEqual(committed.actions.at(-1),{kind:'move',id:1,dx:0,dy:1})
   assert.deepEqual(await polygons(),preview,'A keyboard commit must not keep applying the held pointer preview.')
   await p.mouse.up()
   assert.deepEqual(await saved(p),committed,'Releasing after a keyboard commit must not move the piece twice.')
   await p.keyboard.press('Escape')
   assert.deepEqual(await polygons(),preview)
   await p.reload()
   assert.deepEqual(await saved(p),committed)
   assert.deepEqual(await polygons(),preview)
   results.arrow={page:committed,polygons:preview}
  }finally{await p.context().close()}
 }
 await writeFile(work+'/area-cut-interactions.json',JSON.stringify(results,null,2))
 console.log('area Reset pending cut, Enter during drag, arrow commit and release OK')
}
async function notebookTabs(){
 const p=await open(app)
 const context=p.context()
 const pages=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('area-studio.notebook')).pages)
 await slide(p,[4,2],[4,7])
 await p.click('[data-dx="-1"]')
 await p.fill('#guess','35')
 await p.fill('#note','The parallelogram keeps its height.')
 const parallelogram=await saved(p)

 const q=await context.newPage()
 q.setDefaultTimeout(3500)
 await q.goto(new URL('?shape=triangle',p.url()).href)
 await slide(q,[2,5],[6,5])
 await q.click('#turn')
 await slide(q,[5,3],[9,6])
 await q.fill('#guess','24')
 await q.fill('#note','The triangle keeps its base and halves its height.')
 const triangle=await saved(q)

 await p.fill('#note','The same parallelogram pieces keep their area.')
 parallelogram.note=await p.inputValue('#note')
 assert.deepEqual((await pages())[1],triangle,'Saving one lesson must preserve the other tab’s lesson.')
 await q.reload()
 assert.equal(await q.inputValue('#note'),triangle.note)
 assert.equal(await q.textContent('#result'),'Rectangle complete')

 await q.click('#undo')
 const triangleUndo=await saved(q)
 await p.selectOption('#task','1')
 assert.deepEqual(await saved(p),triangleUndo,'Switching lessons must load the most recently saved construction.')
 await p.selectOption('#task','0')
 assert.deepEqual(await saved(p),parallelogram)

 await q.click('#reset')
 await p.fill('#guess','36')
 parallelogram.guess='36'
 await q.click('#undo')
 assert.deepEqual((await pages())[0],parallelogram,'Undo reset must preserve the other tab’s answer.')
 assert.deepEqual((await pages())[1],triangleUndo)

 const r=await context.newPage()
 r.setDefaultTimeout(3500)
 await r.goto(new URL('?shape=parallelogram',p.url()).href)
 await q.selectOption('#task','2')
 await q.fill('#note','A trapezoid lesson started in another tab.')
 const trapezoid=await saved(q)
 const imported={task:2,actions:[],selected:0,mode:'cut',note:'Imported trapezoid explanation.',guess:'24'}
 const file={name:'trapezoid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(imported))}
 for(const accept of [false,true]){
  const waiting=r.waitForEvent('dialog')
  await r.setInputFiles('#load',file)
  const dialog=await waiting
  assert.match(dialog.message(),/Replace the saved trapezoid/)
  if(accept)await dialog.accept()
  else await dialog.dismiss()
  await r.waitForFunction(note=>JSON.parse(localStorage.getItem('area-studio.notebook')).pages[2].note===note,accept?imported.note:trapezoid.note)
  assert.deepEqual((await pages())[2],accept?imported:trapezoid)
  assert.deepEqual((await pages())[0],parallelogram)
  assert.deepEqual((await pages())[1],triangleUndo)
 }
 await r.reload()
 assert.equal(await r.inputValue('#note'),imported.note)
 await q.selectOption('#task','0')
 assert.equal(await q.inputValue('#guess'),'36')
 assert.deepEqual((await pages())[2],imported)
 await context.close()
 console.log('area separate lesson tabs, switching, import cancel/replace, reset/undo OK')
}
try{
 await cancelDrag()
 await cutInteractions()
 for(const [w,h] of cancelOnly?[]:[[1440,900],[390,844],[320,568],[390,610]]){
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
 if(!cancelOnly)await notebookTabs()
}finally{await done()}
