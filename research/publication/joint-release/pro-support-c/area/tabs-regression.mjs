import assert from 'node:assert/strict'
import {work,open,audit,download,done} from '../../../scripts/work-products/helpers.mjs'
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
try{await notebookTabs()}finally{await done()}
