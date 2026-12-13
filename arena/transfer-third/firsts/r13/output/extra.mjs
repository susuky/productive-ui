import {session} from './session.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {strict as assert} from 'node:assert'
await session(async(browser,url)=>{
 const ctx=await browser.newContext({viewport:{width:320,height:568},isMobile:true,hasTouch:true})
 const p=await ctx.newPage()
 const problems=[]
 p.on('pageerror',e=>problems.push(e.message))
 p.setDefaultTimeout(2500)
 await ctx.setOffline(true)
 await p.goto(pathToFileURL(resolve('site/index.html')).href)
 await p.locator('#file').setInputFiles('input/samples/evening-shift.json')
 await p.getByText('已匯入 14 間').waitFor()
 await p.locator('#note').fill('無網路開啟')
 await p.locator('#save').tap()
 await p.reload()
 assert.equal(await p.locator('#note').inputValue(),'無網路開啟')
 console.log('PASS file:// offline startup, import, save, reload')
 await ctx.setOffline(false)
 await p.goto(url+'site/')
 await p.locator('#note').focus()
 await p.locator('#note').fill('確認浴室換氣')
 for(const height of [315,280]){
  await p.setViewportSize({width:320,height})
  await p.waitForTimeout(100)
  await p.screenshot({path:'output/typing-'+height+'.png'})
  console.log('Typing at',height,'scrollY',await p.evaluate(()=>scrollY),'save',await p.locator('#save').boundingBox())
 }
 await p.setViewportSize({width:320,height:480})
 await p.locator('#save').tap()
 const rooms=Array.from({length:75},(_,i)=>({
   id:'e'+i, floor: ['B1','10F','11F'][Math.floor(i/25)], name:i%25===24?'交誼廳':String(i%25+1).padStart(3,'0'), status:i%2===0?'待修':'待檢',
   note:i%25===24?'  請補充茶水 🍵\r\n第二行  \r\n第三行保留\r\n\r\n  ':''
 }))
 const work={format:'room-ledger/v1',rooms,selectedId:'e74',filters:{floor:'11F',status:'待檢'},undo:{id:'e24',status:'完成',note:'交接'}}
 const upload=async w=>{
   await p.locator('#file').setInputFiles({name:'移交.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(w))})
   await p.waitForFunction(w=>JSON.stringify(JSON.parse(localStorage.getItem('room-ledger/v1')))===JSON.stringify(w),w)
 }
 await upload(work)
 await p.screenshot({path:'output/unseen.png'})
 assert(await p.locator('#outside').isVisible())
 await p.getByRole('radio',{name:'完成'}).tap()
 await p.locator('#save').tap()
 let saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('room-ledger/v1')))
 assert.deepEqual(saved.rooms[74],{...rooms[74],status:'完成'})
 await p.locator('#next').tap()
 assert.equal(await p.locator('#room').textContent(),'11F 002')
 await p.locator('#undo').tap()
 assert.equal(await p.locator('#room').textContent(),'11F 交誼廳')
 await p.locator('#filter').selectOption('all')
 await p.locator('#floor').selectOption('all')
 await p.locator('#rooms').evaluate(el=>el.scrollTop=0)
 await p.getByRole('button',{name:/選取 B1 交誼廳/}).tap()
 await p.locator('#note').fill('另一樓層的交誼廳')
 await p.locator('#save').tap()
 saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('room-ledger/v1')))
 assert.deepEqual(saved.rooms[74],rooms[74])
 assert.equal(saved.rooms[24].note,'另一樓層的交誼廳')
 await p.locator('#next').tap()
 assert.equal(await p.locator('#room').textContent(),'10F 001')
 assert.equal(await p.evaluate(()=>scrollY),0)
 console.log('PASS 75 records, three identically named lounges, leading zeros, CRLF, hidden selected import, floor transition')
 await upload({...work,selectedId:null})
 assert(await p.locator('#details').isHidden())
 await p.locator('#undo').tap()
 assert.equal(await p.locator('#room').textContent(),'B1 交誼廳')
 assert.equal(await p.locator('#note').inputValue(),'交接')
 assert(await p.locator('#outside').isVisible())
 console.log('PASS null selection import, hidden undo target retained')
 assert.deepEqual(problems,[])
})
