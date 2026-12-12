import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'
import assert from 'node:assert/strict'
const night=JSON.parse(await readFile('night.json','utf8'))
const server=createServer(async(req,res)=>{
  try{
    const path=req.url==='/'?'index.html':req.url.slice(1)
    assert(['index.html','app.js','style.css','art.js','night.json'].includes(path))
    const mime={css:'text/css',js:'text/javascript',html:'text/html',json:'application/json'}[path.split('.')[1]]
    res.setHeader('Content-Type',mime+'; charset=utf-8')
    res.end(await readFile(path))
  }catch{res.writeHead(404).end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const host='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({channel:'chrome',headless:true})
console.log(browser.version())
const issues=[]
async function start(width,height){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<800})
  const page=await ctx.newPage()
  page.setDefaultTimeout(2500)
  page.on('pageerror',e=>{console.log('page error',e);issues.push(e.message)})
  await page.goto(host)
  await page.waitForSelector('.pick')
  return page
}
try{
  for(const [width,height] of [[1440,900],[390,640],[320,480]]){
    await exercise(width,height)
    await storageChecks(width,height)
  }
  assert.deepEqual(issues,[])
}finally{
  await browser.close()
  server.close()
}

async function exercise(w,h){
  const p=await start(w,h)
  const sample=structuredClone(night)
  const all=sample.targets
  const wanted=all[4]
  const find=(page,id)=>page.locator('li').filter({has:page.locator('.id',{hasText:id})})
  const row=find(p,wanted.id)
  const act=async el=>w<800?el.tap():el.click()
  const overflow=async page=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const pending=async(page,id)=>assert.equal(await page.locator('#next span').textContent(),id)
  const order=async(page,targets)=>assert.deepEqual(await page.locator('li .id').allTextContents(),targets.map(t=>t.id))
  async function download(page){
    const [file]=await Promise.all([page.waitForEvent('download'),page.click('#download')])
    return JSON.parse(await readFile(await file.path(),'utf8'))
  }
  await order(p,all)
  await pending(p,'M 45')
  await overflow(p)
  assert.equal(await p.locator('#sample').innerText(),'Sample data')
  await act(p.locator('#observe'))
  all[0].status='observed'
  await pending(p,'NGC 869')
  await p.fill('#find','double clus')
  assert.equal(await p.locator('.pick:visible').count(),2)
  await act(row.locator('.pick'))
  await act(p.locator('#skip'))
  wanted.status='skipped'
  wanted.note='Red stars near the edge.\nVisitor notes\n\n第二次紀錄 · 7 min'
  await p.fill('#note',wanted.note)
  await overflow(p)
  await p.reload()
  await p.waitForSelector('.pick')
  assert.deepEqual(await download(p),sample)
  await p.fill('#find','ngc884')
  assert.equal(await p.locator('.pick:visible').count(),1)
  if(w<800)await act(row.locator('.pick'))
  assert.equal(await p.inputValue('#note'),wanted.note)
  await act(p.locator('#restore'))
  wanted.status='planned'
  assert.equal(await row.locator('.status').textContent(),'Planned')
  await p.click('#clear')
  const up=row.getByRole('button',{name:/Move .* up/})
  await up.focus()
  await p.keyboard.press('Enter')
  assert(await up.evaluate(el=>el===document.activeElement))
  await act(up)
  await act(up)
  all.splice(4,1)
  all.splice(1,0,wanted)
  await order(p,all)
  await pending(p,wanted.id)
  await p.reload()
  await p.waitForSelector('.pick')
  await order(p,all)
  await pending(p,wanted.id)
  await p.fill('#find','Orion')
  await pending(p,wanted.id)
  assert.equal(await p.locator('.pick:visible').count(),2)
  const result=await download(p)
  assert.deepEqual(result,sample)
  const bytes=Buffer.from(JSON.stringify(result))
  const phone=await start(320,480)
  const load=buffer=>phone.setInputFiles('#file',{name:'night.json',mimeType:'application/json',buffer})
  await load(Buffer.from('{}'))
  await phone.waitForSelector('#message')
  assert.deepEqual(await download(phone),night)
  await load(bytes)
  await phone.tap('#cancel')
  assert.deepEqual(await download(phone),night)
  await load(bytes)
  await phone.tap('#replace')
  await order(phone,all)
  await pending(phone,wanted.id)
  assert.equal(await phone.inputValue('#note'),wanted.note)
  await phone.tap('#observe')
  wanted.status='observed'
  await phone.reload()
  await phone.waitForSelector('.pick')
  await pending(phone,'NGC 869')
  await find(phone,wanted.id).locator('.pick').tap()
  await phone.tap('#restore')
  wanted.status='planned'
  await pending(phone,wanted.id)
  await phone.tap('#skip')
  wanted.status='skipped'
  await phone.tap('#next')
  assert.equal(await phone.inputValue('#note'),night.targets[1].note)
  assert.deepEqual(await download(phone),sample)
  await phone.fill('#find','no such object')
  assert(await phone.locator('#empty').isVisible())
  await phone.tap('#reset')
  for(const t of all.filter(t=>t.status==='planned')){
    await pending(phone,t.id)
    await phone.tap('#next')
    await phone.tap('#observe')
    t.status='observed'
  }
  assert.equal(await phone.locator('#next').textContent(),'Night complete')
  assert.deepEqual(await download(phone),sample)
  await overflow(phone)
  assert.equal((await new AxeBuilder({page:p}).analyze()).violations.length,0)
  console.log(w+'x'+h,'passed queue, matching, notes, moves, undo, persistence, JSON transfer, completion, overflow & axe')
  await phone.context().close()
  await p.context().close()
}

async function storageChecks(w,h){
  const p=await start(w,h)
  const peer=await p.context().newPage()
  peer.setDefaultTimeout(2500)
  await peer.goto(host)
  await peer.waitForSelector('.pick')
  const before=await p.locator('#skip').boundingBox()
  await p.click('#skip')
  const after=await p.locator('#skip').boundingBox()
  assert.equal(before.x,after.x)
  assert.equal(before.width,after.width)
  await peer.waitForSelector('.active [data-state=skipped]')
  await peer.fill('#note','handoff\nconfirmed')
  await p.waitForFunction(()=>document.querySelector('#note').value==='handoff\nconfirmed')
  await p.context().setOffline(true)
  await p.click('#restore')
  await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('Unavailable')}})
  await p.fill('#note','unsaved')
  assert.equal(await p.locator('#save').innerText(),'Unsaved')
  assert(await p.locator('#message').isVisible())
  await p.evaluate(()=>delete Storage.prototype.setItem)
  await p.context().setOffline(false)
  await p.reload()
  await p.waitForSelector('.pick')
  assert.equal(await p.inputValue('#note'),'handoff\nconfirmed')
  await p.context().close()
  console.log(w,'fixed button, peer sync, offline editing, failed write, reload OK')
}
