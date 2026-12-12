import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
const start = pathToFileURL(process.cwd()+'/app/index.html').href
const seed = JSON.parse(readFileSync('app/load.json'))
const out='checks/'+process.argv[2]+'-'
const b=await chromium.launch({headless:true,args:['--disable-gpu']})
const errors=[]
function track(page){
  page.on('pageerror',e=>errors.push(String(e)))
  page.setDefaultTimeout(3500)
  return page
}
async function open(width,height) {
  const ctx=await b.newContext({viewport:{width,height},hasTouch:width<400})
  const p=track(await ctx.newPage())
  await p.goto(start)
  return p
}
const get=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('ceramic-shelves-v1')))
const shot=(p,name)=>p.screenshot({path:out+name+'.png',fullPage:true})
async function enter(p,id,s,x,y) {
 await p.selectOption('#pick',id)
 await p.selectOption('#destination',s)
 await p.fill('#x',String(x));await p.fill('#y',String(y))
 await p.press('#y','Enter')
}
const data=(v)=>({name:'input.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v))})
async function importLoad(p,file) {
 await p.locator('#import').setInputFiles(file)
 await p.waitForTimeout(90)
}
async function drag(p,id,s,x,y,touch=false) {
 const item=p.locator('.tile[data-piece='+id+']'),target=p.locator('.board[data-shelf='+s+']')
 const source=await item.boundingBox(),box=await target.boundingBox()
 const start={x:source.x+source.width*.3,y:source.y+source.height*.4}
 const end={x:box.x+x*box.width/420+source.width*.3,y:box.y+y*box.height/360+source.height*.4}
 if(touch) {
  const c=await p.context().newCDPSession(p)
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]})
  await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[end]})
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await c.detach()
 } else {
  await p.mouse.move(start.x,start.y);await p.mouse.down()
  await p.mouse.move(end.x,end.y,{steps:8})
  await shot(p,'active-'+id+'-'+x)
  await p.mouse.up()
 }
}
let page
try {
 page=await open(1280,800)
 // Use data saved in the original editor.
 const old=JSON.parse(readFileSync('checks/baseline-export.json'))
 await page.evaluate(v=>localStorage.setItem('ceramic-shelves-v1',JSON.stringify(v)),old)
 await page.reload()
 assert.equal(await page.locator('.piece p').nth(2).textContent(),'Checked flat')
 await importLoad(page,'app/load.json')
 assert.deepEqual(await get(page),seed)
 console.log('PASS legacy account, baseline export, original JSON')
 await drag(page,'P01','S1',70,140)
 const moved=await get(page)
 assert.deepEqual(moved.pieces[0],{...seed.pieces[0],x:70,y:140})
 assert.deepEqual(moved.pieces.slice(1),seed.pieces.slice(1))
 await shot(page,'touching')
 console.log('PASS direct placement touching P03 at X 190')
 await drag(page,'P01','S1',71,156)
 assert.deepEqual(await get(page),moved)
 assert.match(await page.locator('.shelf-status').innerText(),/P03/)
 await shot(page,'overlap')
 await drag(page,'P02','S1',10,20)
 assert.deepEqual(await get(page),moved)
 assert.match(await page.locator('.shelf-status').innerText(),/clearance/)
 await drag(page,'P01','S1',-8,10)
 assert.deepEqual(await get(page),moved)
 assert.match(await page.locator('.shelf-status').innerText(),/Outside/)
 console.log('PASS direct overlap, clearance and negative coordinate rejection')
 await drag(page,'P01','S2',290,200)
 const cross=await get(page)
 assert.deepEqual(cross.pieces[0],{...seed.pieces[0],x:290,y:200,shelfId:'S2'})
 await shot(page,'cross')
 console.log('PASS direct transfer with off-center grab')
 for (const [id,s,x,y,pattern] of [['P01','S2',301,240,/Outside/],['P01','S2',300,241,/Outside/],['P01','S2',150,40,/Overlaps/],['P02','S1',120,20,/clearance/],['P01','S2','',8,/numbers/]]) {
  await enter(page,id,s,x,y)
  assert.match(await page.locator('#notice').innerText(),pattern)
  assert.deepEqual(await get(page),cross)
 }
 await enter(page,'P01','S2',300,240)
 const corner=await get(page)
 assert.deepEqual(corner.pieces[0],{...seed.pieces[0],x:300,y:240,shelfId:'S2'})
 await page.reload()
 await page.click('#undo')
 assert.deepEqual((await get(page)).pieces,cross.pieces)
 await page.reload()
 await page.click('#redo')
 assert.deepEqual((await get(page)).pieces,corner.pieces)
 console.log('PASS precise bounds and field rejection, exact corner, reload Undo and Redo')
 await page.focus('.tile[data-piece=P01]')
 await page.keyboard.press('ArrowLeft')
 assert.equal((await get(page)).pieces[0].x,299)
 await page.keyboard.press('Control+z')
 assert.deepEqual((await get(page)).pieces,corner.pieces)
 const text='\n茶碗 "A"\n\nKeep  two spaces & a trailing blank.  '
 await page.click('[data-note=P03]')
 await page.fill('textarea',text)
 await page.click('#note .primary')
 assert.equal(await page.evaluate(()=>document.activeElement.dataset.note),'P03')
 await page.reload()
 assert.equal(await page.locator('.piece p').nth(2).textContent(),text)
 const saved=await get(page)
 assert.deepEqual(saved.pieces,corner.pieces.map(p=>p.id==='P03'?{...p,note:text}:p))
 const download=page.waitForEvent('download')
 await page.click('#download')
 const d=await download
 await d.saveAs(out+'handoff.json')
 assert.deepEqual(JSON.parse(readFileSync(out+'handoff.json')),saved)
 console.log('PASS keyboard nudge, Undo, multiline note, focus, full native download')
 await page.context().close()
 page=await open(390,844)
 await importLoad(page,out+'handoff.json')
 assert.deepEqual(await get(page),saved)
 await page.reload()
 await page.click('#undo')
 assert.deepEqual((await get(page)).pieces,corner.pieces)
 await page.click('#undo')
 assert.deepEqual((await get(page)).pieces,cross.pieces)
 await page.click('#redo')
 await page.click('#redo')
 assert.deepEqual(await get(page),saved)
 await enter(page,'P01','S1',0,0)
 assert.deepEqual((await get(page)).pieces[0],{...seed.pieces[0],x:0,y:0})
 await shot(page,'resumed')
 console.log('PASS transfer to fresh 390px context, 2 undo/redo, further edit')
 const prior=await get(page)
 await importLoad(page,{...data(seed),buffer:Buffer.from('{')})
 assert.deepEqual(await get(page),prior)
 assert.match(await page.innerText('#file-status'),/unchanged/)
 const invalid=structuredClone(seed);invalid.pieces[2].x=490
 await importLoad(page,data(invalid));assert.deepEqual(await get(page),prior)
 await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('write unavailable')}})
 await enter(page,'P01','S1',15,15)
 assert.match(await page.innerText('#notice'),/save failed/)
 assert.deepEqual(await get(page),prior)
 await page.click('[data-note=P01]')
 await page.fill('textarea','draft note')
 await page.click('#note .primary')
 assert.equal(await page.inputValue('textarea'),'draft note')
 assert.match(await page.innerText('#note-error'),/save failed/)
 assert.deepEqual(await get(page),prior)
 await page.reload();await enter(page,'P01','S1',15,15)
 assert.equal((await get(page)).pieces[0].x,15)
 console.log('PASS malformed file and invalid geometry rejection, failed save, retry')
 const empty={...seed,title:'Unloaded',pieces:[]}
 await importLoad(page,data(empty))
 await page.reload()
 assert.equal(await page.locator('.empty').count(),2)
 assert.equal(await page.locator('.tile').count(),0)
 assert.equal(await page.locator('#editor').isVisible(),false)
 await shot(page,'empty')
 await importLoad(page,data(seed))
 assert.deepEqual(await get(page),seed)
 console.log('PASS empty load, reopen and restore')
 for(const [width,height] of [[390,844],[320,568]]) {
  page=await open(width,height)
  await page.locator('.board').first().evaluate(b=>b.scrollIntoView({block:'center'}))
  await drag(page,'P01','S1',40,130,true)
  const value=await get(page)
  assert.ok(value,'touch move missing')
  const bowl=value.pieces[0]
  assert.ok(Math.abs(bowl.x-40)<=1 && Math.abs(bowl.y-130)<=1,JSON.stringify(bowl))
  await shot(page,'touch-'+width)
  await page.locator('.tile[data-piece=P03] b').tap()
  assert.equal(await page.inputValue('#pick'),'P03')
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  console.log('PASS touch label and direct placement',width,bowl.x,bowl.y)
 }
 assert.deepEqual(errors,[])
 console.log('PASS no page errors')
} catch(e) {
 console.error(e,errors)
 if(page && !page.isClosed()) await shot(page,'failure')
 process.exitCode=1
} finally {await b.close()}
