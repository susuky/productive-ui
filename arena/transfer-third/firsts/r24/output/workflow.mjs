import { run } from './runtime.mjs'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const version = process.argv[2] || 'first'
const screenshot = async (p,name) => p.screenshot({path:'output/'+version+'-'+name+'.png'})
const east = ['branches',0,'stops',0,'books',0,'copies']
const west = ['branches',1,'stops',1,'books',1,'copies']
const eastNote='週三多帶一本，回程補登。'
const westNote='西區留一本給讀書會。\n週五送到 📚'
const phoneNote=westNote+'，補登完成'
const errors=[]
const original=JSON.parse(await fs.readFile('input/samples/bookmobile.json'))
const expected=structuredClone(original)
async function download(p,id,name){
 const done=p.waitForEvent('download')
 await p.locator('#'+id).click()
 const file=await done
 const path='output/'+version+'-'+name+'.json'
 await file.saveAs(path)
 console.log('Downloaded',name,file.suggestedFilename())
 return {path,content:JSON.parse(await fs.readFile(path))}
}
async function upload(p,id,file){
 const choice=p.waitForEvent('filechooser')
 await p.locator('#'+id).click()
 await (await choice).setFiles(file)
 await p.waitForTimeout(130)
}
async function identity(p,path,value,note){
 const active=p.locator('[data-active]')
 assert.deepEqual(await active.evaluate(el=>el.node.getPath()),path)
 assert.equal(await active.locator('.jsoneditor-value').textContent(),String(value))
 assert.equal(await p.locator('#target .data-value').textContent(),JSON.stringify(value))
 if(note!==undefined) assert.equal(await p.locator('#note').inputValue(),note)
 const pos=await active.boundingBox(), tree=await p.locator('div.jsoneditor-tree').boundingBox()
 assert.ok(pos.y>=tree.y-1&&pos.y+pos.height<=tree.y+tree.height+1,JSON.stringify({pos,tree}))
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 console.log('Visible',path.join('.'),value,'note:',note)
}
async function edit(p,text){
 await p.keyboard.press('Control+a')
 await p.keyboard.type(text)
 await p.locator('#actions i').first().evaluate(el=>document.activeElement.blur())
 await p.waitForTimeout(250)
}
async function mode(p,name){
 await p.locator('button.jsoneditor-modes').click()
 console.log('modes',await p.locator('.jsoneditor-contextmenu').allInnerTexts())
 await p.getByText(name,{exact:true}).last().click()
 await p.waitForTimeout(180)
}
await run('site', async(browser,url)=>{
 async function page(width,height){
  const context=await browser.newContext({viewport:{width,height},isMobile:width<600,hasTouch:width<600,acceptDownloads:true})
  const p=await context.newPage()
  p.setDefaultTimeout(3000)
  p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  p.on('pageerror',err=>{errors.push(err.stack);console.log(err.stack)})
  p.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('blob:')&&!req.url().startsWith('data:'))errors.push(req.url())})
  await p.goto(url)
  return p
 }
 const p=await page(1280,800)
 try {
 await screenshot(p,'desktop-start')
 await p.locator('.jsoneditor-expand-all').click()
 const first=p.locator('.jsoneditor-number').first()
 await first.click()
 await p.locator('#toggle').click()
 await p.locator('#note').fill('舊筆記')
 await p.locator('#note').fill(eastNote)
 await first.click()
 await edit(p,'8')
 await identity(p,east,8,eastNote)
 await p.locator('.jsoneditor-undo').click()
 await identity(p,east,3,eastNote)
 await p.locator('.jsoneditor-redo').click()
 await identity(p,east,8,eastNote)
 expected.branches[0].stops[0].books[0].copies=8
 await p.locator('.jsoneditor-number').last().click()
 await p.locator('#toggle').click()
 await p.locator('#note').fill(westNote)
 await identity(p,west,2,westNote)
 await p.locator('.jsoneditor-collapse-all').click()
 await p.locator('.bookmark').first().click()
 await identity(p,east,8,eastNote)
 await p.locator('.bookmark').nth(1).click()
 await identity(p,west,2,westNote)
 await screenshot(p,'desktop')
 const q=p.locator('.jsoneditor-search input')
 await q.fill('海邊的信')
 await q.press('Enter')
 await p.waitForTimeout(500)
 console.log('Search',await p.locator('.jsoneditor-results').textContent())
 assert.match(await p.locator('.jsoneditor-results').textContent(),/2/)
 await q.fill('')
 await q.press('Enter')
 await p.waitForTimeout(350)
 await mode(p,'Code')
 await screenshot(p,'code')
 const ace=p.locator('.ace_text-input')
 await ace.focus()
 await p.keyboard.press('Control+a')
 await p.keyboard.insertText('{"invalid":')
 await p.locator('#export').click()
 assert.match(await p.locator('#message').innerText(),/修正/)
 expected.onDuty='小青'
 await ace.focus()
 await p.keyboard.press('Control+a')
 await p.keyboard.insertText(JSON.stringify(expected,null,2))
 await p.waitForTimeout(140)
 const codeRaw=await download(p,'download','code-raw')
 assert.deepEqual(codeRaw.content,expected)
 await mode(p,'Tree')
 await p.locator('.bookmark').nth(1).click()
 await identity(p,west,2,westNote)
 const work=await download(p,'export','desktop-work')
 assert.deepEqual(work.content.document,expected)
 assert.deepEqual(work.content.bookmarks,[{path:east,note:eastNote},{path:west,note:westNote}])
 assert.deepEqual(work.content.selectedPath,west)
 const phone=await page(320,568)
 try {
 await screenshot(phone,'phone-initial')
 await upload(phone,'import',work.path)
 await screenshot(phone,'phone-resume')
 await identity(phone,west,2,westNote)
 for (const selector of ['#target','#note','#toggle','#show-list']) {
   const r=await phone.locator(selector).boundingBox()
   assert.ok(r.x>=0&&r.y>=0&&r.x+r.width<=321&&r.y+r.height<569)
 }
 await phone.locator('#show-list').tap()
 await screenshot(phone,'phone-list')
 await phone.locator('.bookmark').first().tap()
 await identity(phone,east,8,eastNote)
 await phone.locator('#show-list').tap()
 await phone.locator('.bookmark').last().tap()
 await identity(phone,west,2,westNote)
 await phone.locator('#target').tap()
 await edit(phone,'7')
 await phone.locator('#note').tap()
 await phone.locator('#note').fill(phoneNote)
 await identity(phone,west,7,phoneNote)
 expected.branches[1].stops[1].books[1].copies=7
 const returned=await download(phone,'export','phone-work')
 const raw=await download(phone,'download','phone-raw')
 assert.deepEqual(raw.content,expected)
 assert.deepEqual(returned.content.document,expected)
 assert.deepEqual(returned.content.selectedPath,west)
 assert.deepEqual(returned.content.bookmarks,[{path:east,note:eastNote},{path:west,note:phoneNote}])
 const next=await page(1120,760)
 await upload(next,'import',returned.path)
 await identity(next,west,7,phoneNote)
 await screenshot(next,'desktop-return')
 await next.locator('#toggle').click()
 assert.equal(await next.locator('.bookmark').count(),1)
 await next.locator('.bookmark').click()
 await identity(next,east,8,eastNote)
 const removed=await download(next,'export','removed')
 assert.deepEqual(removed.content.bookmarks,[{path:east,note:eastNote}])
 assert.deepEqual(removed.content.document,expected)
 await upload(next,'import',raw.path)
 assert.match(await next.locator('#message').innerText(),/匯入失敗/)
 await identity(next,east,8,eastNote)
 await upload(next,'open',raw.path)
 assert.equal(await next.locator('.bookmark').count(),0)
 assert.deepEqual((await download(next,'download','reopened')).content,expected)
 const mid=await page(390,700)
 await upload(mid,'import',returned.path)
 await identity(mid,west,7,phoneNote)
 await screenshot(mid,'390-resume')
 await mid.locator('#show-list').tap()
 await screenshot(mid,'390-shelf')
 } catch(e){await screenshot(phone,'phone-error');throw e}
 console.log('Page errors or external requests',errors)
 assert.deepEqual(errors,[])
 console.log('PASS desktop → 320 mobile → fresh desktop + 390 mobile')
 } catch(e){console.log('ERRORS',errors);await screenshot(p,'failure');throw e}
})
