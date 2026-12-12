import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({headless:true,args:['--disable-gpu']})
try{
 for (const [width,height] of [[320,568],[390,844]]){
  const ctx=await b.newContext({viewport:{width,height},hasTouch:true})
  const p=await ctx.newPage()
  await p.goto(pathToFileURL(process.cwd()+'/app/index.html').href)
  await p.locator('.board').first().evaluate(n=>n.scrollIntoView({block:'start'}))
  const cup=await p.locator('.tile[data-piece=P04]').boundingBox()
  const lower=await p.locator('.board').first().boundingBox()
  const client=await ctx.newCDPSession(p)
  const send=(type,point)=>client.send('Input.dispatchTouchEvent',{type,touchPoints: point?[point]:[]})
  const from={x:cup.x+cup.width/2,y:cup.y+cup.height/2}
  const to={x:lower.x+lower.width*(295+45)/420,y:lower.y+lower.height*(20+45)/360}
  await send('touchStart',from);await send('touchMove',to)
  await p.screenshot({path:'checks/mobile-'+width+'-drag.png'})
  await send('touchEnd')
  const get=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ceramic-shelves-v1')))
  const moved=await get()
  assert.equal(moved.pieces[3].shelfId,'S1')
  assert.equal(moved.pieces[3].x,295)
  assert.equal(moved.pieces[3].y,20)
  await p.screenshot({path:'checks/mobile-'+width+'-result.png'})
  await p.reload()
  await p.tap('#undo')
  await p.tap('[data-note=P04]')
  await p.tap('#note .primary')
  assert.equal(await p.isEnabled('#redo'),true)
  await p.tap('#redo')
  assert.deepEqual(await get(),moved)
  console.log('PASS',width,height,'touch moved P04 to S1 at 295, 20. Reload and tap Undo. Unchanged note preserved Redo.')
  await ctx.close()
 }
}finally{await b.close()}
