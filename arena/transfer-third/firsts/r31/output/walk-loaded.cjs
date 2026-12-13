const run=require('./serve.cjs')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const original=JSON.parse(fs.readFileSync('input/samples/bookmobile.json','utf8'))
const dir='output/'+process.argv[2]
fs.mkdirSync(dir,{recursive:true})
const E='branches[0].stops[0].books[0].copies',W='branches[1].stops[1].books[1].copies'
const east=['branches',0,'stops',0,'books',0,'copies'], west=['branches',1,'stops',1,'books',1,'copies']
const eastNote='週三送達，記得核對架號 03。',westNote='明天補送兩本，和東區一起確認。',mobileNote='已補送兩本。\n再補一本 📖，聯絡櫃台。'
let p
const out = name => dir+'/'+name
const click = s=> p.locator(s).click()
const snap = async name=>{await p.waitForTimeout(120);await p.screenshot({path:out(name+'.png')})}
const check = (a,b,title)=>{assert.deepStrictEqual(a,b);console.log('PASS',title||String(b).slice(0,50))}
const current = async()=>p.locator('#path').textContent()
const reading = async()=>p.locator('#value').textContent()
const note = async()=>p.locator('#note').inputValue()
const rowValue=()=>p.locator('.current-field .jsoneditor-value')
const listItem=path=>p.locator('.record').filter({hasText:path})
const edit=async t=>{const v=rowValue();await v.click();await v.fill(t);await v.blur();await p.waitForTimeout(350)}
const wait=ms=>p.waitForTimeout(ms)
async function download(id,name) {
 const promise=p.waitForEvent('download')
 await click(id)
 const d=await promise
 await d.saveAs(out(name))
 console.log('Download',d.suggestedFilename())
 return JSON.parse(fs.readFileSync(out(name),'utf8'))
}
async function importFile(id,name) {
 const promise=p.waitForEvent('filechooser')
 await click(id)
 await (await promise).setFiles(out(name))
 await wait(200)
}
async function inView(){
 const vis=await p.evaluate(()=>Object.fromEntries(['.current-field .jsoneditor-value','#context','#identity','#value','#path','#note'].map(s=>{
 const el=document.querySelector(s),r=el.getBoundingClientRect()
 let clipped=false
 for(let par=el.parentElement;par;par=par.parentElement){
  const z=par.getBoundingClientRect()
  if(getComputedStyle(par).overflowY!=='visible'&&(r.bottom>z.bottom+.5||r.top<z.top-.5))clipped=true
 }
 return [s,{x:r.x,y:r.y,width:r.width,height:r.height,ok:r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&!clipped}]
 })))
 console.log('First frame geometry',vis)
 return Object.values(vis).every(v=>v.ok)
}
run(async(browser,url)=>{
 const errors=[]
 async function fresh(w,h){
  const c=await browser.newContext({viewport:{width:w,height:h},acceptDownloads:true,hasTouch:w<800,isMobile:w<800,locale:'zh-TW'})
  p=await c.newPage()
  p.setDefaultTimeout(3000)
  p.on('pageerror',e=>{errors.push(e.message);console.error('error',e.message)})
  p.on('console',m=>{if(m.type()==='error')console.error('console',m.text().slice(0,1000))})
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  await p.goto(url+'/site/')
  await p.waitForLoadState('networkidle'); await c.setOffline(true)
  console.log('Browser',w,h)
 }
 try{
 await fresh(1366,800)
 await snap('desktop-initial')
 await click('.jsoneditor-expand-all')
 await p.locator('.jsoneditor-field',{hasText:/^copies$/}).first().click()
 check(await current(),E)
 await click('#mark')
 await p.locator('#note').fill('舊筆記')
 await p.locator('#note').fill(eastNote)
 await edit('13')
 check(await reading(),'13','Tree edit 3 to 13')
 await click('.jsoneditor-undo');await wait(200)
 check(await reading(),'3','Tree undo')
 await click('.jsoneditor-redo');await wait(200)
 check(await reading(),'13','Tree redo')
 await p.locator('.jsoneditor-search input').fill('海邊的信')
 await wait(500)
 console.log('search',await p.locator('.jsoneditor-results').innerText())
 await click('.jsoneditor-next')
 await wait(130)
 await p.locator('.jsoneditor-search input').fill('')
 await wait(450)
 await click('.jsoneditor-expand-all')
 await p.locator('.jsoneditor-field',{hasText:/^copies$/}).last().click()
 check(await current(),W)
 await click('#mark');await p.locator('#note').fill(westNote)
 await click('.jsoneditor-collapse-all')
 await listItem(E).click()
 check(await current(),E)
 check(await rowValue().innerText(),'13')
 check(await note(),eastNote)
 await listItem(W).click()
 check(await current(),W)
 check(await rowValue().innerText(),'2')
 check(await note(),westNote)
 await snap('desktop-active')
 await click('#remove')
 check(await p.locator('.record').count(),1,'Remove one bookmark')
 await click('#recover')
 check(await note(),westNote,'Undo removal')
 const d=await download('#download','desktop.json')
 const expected=structuredClone(original)
 expected.branches[0].stops[0].books[0].copies=13
 check(d,expected,'Original JSON edited with no extra keys')
 const work=await download('#export','desktop.work.json')
 check(work.document,expected,'Workspace exact document')
 check(work.bookmarks,[{path:east,note:eastNote},{path:west,note:westNote}],'Two complete notes and paths')
 check(work.selected,west,'Last selected field')
 await p.context().close()
 for(const [width,height] of [[390,712],[320,568]]){
  await fresh(width,height)
  await snap('initial-'+width)
  await p.locator('#workspace-button').tap()
  await snap('menu-'+width)
  await importFile('#import','desktop.work.json')
  await snap('restored-'+width)
  check(await current(),W)
  check(await reading(),'2')
  check(await note(),westNote)
  check(await inView(),true,'Current value, identity and note visible')
  await p.locator('#show-list').tap()
  await snap('list-'+width)
  await listItem(E).tap()
  check(await note(),eastNote)
  await p.locator('#show-list').tap()
  await listItem(W).tap()
  await edit('12')
  check(await reading(),'12','Phone Tree edit')
  await p.locator('#note').fill(mobileNote)
  await snap('edited-'+width)
  await p.locator('#workspace-button').tap()
  const wd=await download('#export','phone-'+width+'.work.json')
  check(wd.document.branches[1].stops[1].books[1].copies,12)
  check(wd.bookmarks[1].note,mobileNote)
  await p.context().close()
 }
 await fresh(1140,694)
 await importFile('#import','phone-320.work.json')
 check(await note(),mobileNote)
 check(await reading(),'12')
 await snap('desktop-return')
 expected.branches[1].stops[1].books[1].copies=12
 check(await download('#download','return.json'),expected,'Complete round trip')
 await click('#remove')
 const removed=await download('#export','removed.work.json')
 check(removed.bookmarks,[{path:east,note:eastNote}],'Removal included in workspace')
 check(removed.selected,west,'Last unbookmarked field retained')
 await importFile('#import','removed.work.json')
 check(await current(),W,'Restore last unbookmarked field')
 check(await p.locator('#note').isVisible(),false,'No note leakage')
 check(errors,[],'No uncaught page errors')
 }catch(e){
  if (p&&!p.isClosed()) await snap('failure')
  throw e
 }
})
