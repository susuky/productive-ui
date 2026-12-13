const assert=require('node:assert/strict')
const fs=require('node:fs')
const sample=JSON.parse(fs.readFileSync('input/samples/bookmobile.json','utf8'))
const runid=process.argv[2]||'journey-a'
const folder='output/'+runid+'/'
fs.mkdirSync(folder,{recursive:true})
const sex='東區／活動中心\n週五核對 2 本 📗'
const swx='西區補兩本，待確認。'
const west=['branches',1,'stops',1,'books',1,'copies']
const east=['branches',0,'stops',0,'books',0,'copies']
const snap=(p,name)=>p.screenshot({path:folder+name+'.png'})
async function menu(p,id){
 const el=p.locator('#'+id)
 if(!await el.isVisible())await p.locator(id==='open'||id==='download'?'.drop:not(.work)':'.drop.work').click()
 await el.click()
}
async function save(p,id,file) {
 const dl=p.waitForEvent('download')
 await menu(p,id)
 const result=await dl
 console.log('download',result.suggestedFilename())
 await result.saveAs(folder+file)
 return JSON.parse(fs.readFileSync(folder+file,'utf8'))
}
async function load(p,id,file){
 const dialog=p.waitForEvent('filechooser')
 await menu(p,id)
 await (await dialog).setFiles(folder+file)
 await p.waitForTimeout(150)
}
async function testCurrent(p,path,value,note) {
 const state=await p.evaluate(()=>({
  path:work.selection, val:document.querySelector('#value').textContent,
  note:document.querySelector('#note').value,
  tree:document.querySelector('.here .jsoneditor-value')?.textContent,
  drawer:document.getElementById('catalog').className,
  count:document.getElementById('count').textContent,
  vw:innerWidth,full:document.body.scrollWidth,
  visible:['.here .jsoneditor-value','#note','#path','#value'].map(sel=>{
   const el=document.querySelector(sel)
   if(!el)return false
   const b=el.getBoundingClientRect()
   return !!(b.width && b.height && b.left>=0 && b.right<=innerWidth+1 && b.top>0 && b.bottom<=innerHeight+1 && el.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)))
  })
 }))
 console.log(JSON.stringify(state))
 assert.deepEqual(state.path,path)
 assert.equal(state.val,String(value))
 assert.equal(state.note,note)
 assert.equal(state.tree,String(value))
 assert.equal(state.full,state.vw)
 assert.ok(state.visible.every(Boolean))
}
let latest
require('./browser.cjs')(async(create,root)=>{
 const errors=[]
 const start=async(w,h,mobile=false)=>{
  const p=await create(w,h,mobile)
  latest=p
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(root+'site/')
  return p
 }
 try{
 const p=await start(1366,768)
 await snap(p,'desktop-first')
 const field=p.locator('.jsoneditor-field').filter({hasText:/^copies$/})
 await field.first().click()
 await p.locator('#toggle').click()
 await p.locator('#note').fill('原始筆記')
 await p.locator('#note').fill(sex)
 await field.last().click()
 await p.locator('#toggle').click()
 await p.locator('#note').fill(swx)
 const value=p.locator('tr.here .jsoneditor-value')
 await value.fill('13');await value.blur()
 await p.waitForTimeout(300)
 await testCurrent(p,west,13,swx)
 await p.locator('.jsoneditor-undo').click()
 await testCurrent(p,west,2,swx)
 await p.locator('.jsoneditor-redo').click()
 await testCurrent(p,west,13,swx)
 sample.branches[1].stops[1].books[1].copies=13
 await p.locator('.jsoneditor-search input').fill('海邊的信')
 await p.waitForTimeout(450)
 console.log('search',await p.locator('.jsoneditor-results').textContent())
 assert.equal(await p.locator('.jsoneditor-value.jsoneditor-highlight').count(),2)
 await p.locator('.jsoneditor-search input').fill('')
 await p.waitForTimeout(300)
 await p.locator('.jsoneditor-collapse-all').click()
 await p.locator('#marks button').first().click()
 await testCurrent(p,east,3,sex)
 await p.locator('#marks button').last().click()
 await testCurrent(p,west,13,swx)
 await snap(p,'desktop-bookmarked')
 await p.locator('button.jsoneditor-modes').click()
 await p.getByText('Code',{exact:true}).first().click()
 await p.waitForTimeout(200)
 await snap(p,'desktop-code')
 console.log('mode',await p.evaluate(()=>editor.getMode()))
 const code=JSON.parse(JSON.stringify(sample))
 code.route='春日巡迴書車 📚（更新）'
 await p.locator('.ace_content').click({position:{x:70,y:40}})
 await p.keyboard.press('Control+a')
 await p.keyboard.insertText(JSON.stringify(code,null,2))
 await p.waitForTimeout(150)
 const raw=await save(p,'download','desktop.json')
 assert.deepEqual(raw,code)
 await p.locator('#marks button').first().click()
 await testCurrent(p,east,3,sex)
 await p.locator('#marks button').last().click()
 const data=await save(p,'export','desktop.work.json')
 assert.deepEqual(data.document,code)
 assert.deepEqual(data.selection,west)
 assert.deepEqual(data.bookmarks,[{path:east,note:sex},{path:west,note:swx}])
 await p.reload()
 await testCurrent(p,west,13,swx)
 console.log('desktop restored')
 const m=await start(320,480,true)
 await m.context().setOffline(true)
 await load(m,'import','desktop.work.json')
 await snap(m,'mobile-first')
 await testCurrent(m,west,13,swx)
 await m.locator('#show').tap()
 await snap(m,'mobile-bookmarks')
 await m.locator('#marks button').first().tap()
 await testCurrent(m,east,3,sex)
 await m.locator('#note').fill('東區改為 7 本 📗')
 await m.locator('.here .jsoneditor-value').fill('7')
 await m.locator('.here .jsoneditor-value').blur()
 await m.waitForTimeout(250)
 code.branches[0].stops[0].books[0].copies=7
 await testCurrent(m,east,7,'東區改為 7 本 📗')
 const edited=await save(m,'export','phone.work.json')
 assert.deepEqual(edited.document,code)
 assert.deepEqual(edited.bookmarks,[{path:east,note:'東區改為 7 本 📗'},{path:west,note:swx}])
 assert.deepEqual(edited.selection,east)
 const n=await start(390,600,true)
 await load(n,'import','phone.work.json')
 await snap(n,'mobile-390')
 await testCurrent(n,east,7,'東區改為 7 本 📗')
 const d=await start(1220,710)
 await load(d,'import','phone.work.json')
 await testCurrent(d,east,7,'東區改為 7 本 📗')
 await d.locator('#toggle').click()
 assert.equal(await d.locator('#marks button').count(),1)
 await d.locator('#undoRemove').click()
 await testCurrent(d,east,7,'東區改為 7 本 📗')
 await d.locator('#toggle').click()
 const finished=await save(d,'export','removed.work.json')
 assert.deepEqual(finished.bookmarks,[{path:west,note:swx}])
 assert.deepEqual(finished.selection,east)
 assert.deepEqual(await save(d,'download','returned.json'),code)
 await d.reload()
 assert.equal(await d.locator('#marks button').count(),1)
 assert.deepEqual(await d.evaluate(()=>work.selection),east)
 console.log('mobile + PC edits and removal OK')
 assert.deepEqual(errors,[])
 } catch(err){await snap(latest,'failure');throw err}
})
