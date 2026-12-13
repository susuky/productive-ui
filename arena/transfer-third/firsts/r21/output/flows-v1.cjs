module.exports = async ({open,url,shift,sample,fs,assert}) => {
 const stage = process.argv[3] || 'v1'
 const path = require('node:path')
 const key = shift.format
 const saved = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)),key)
 const flow = async (label, fn) => {
   process.stdout.write(label + ' ')
   await fn()
   console.log('PASS')
 }
 async function download(p,label,expected) {
   const [file] = await Promise.all([p.waitForEvent('download'),p.locator('#export').click()])
   assert.equal(file.suggestedFilename(),'room-ledger.json')
   const savedAs = path.join(__dirname,stage + '-' + label + '.json')
   await file.saveAs(savedAs)
   const work = JSON.parse(fs.readFileSync(savedAs,'utf8'))
   assert.deepEqual(work,expected)
   return savedAs
 }
 async function importFile(p,file,expected) {
   const [dialog] = await Promise.all([p.waitForEvent('filechooser'),p.locator('#open').click()])
   await dialog.setFiles(file)
   await p.waitForFunction(()=>document.getElementById('message').textContent.startsWith('已匯入'))
   assert.deepEqual(await saved(p),expected)
 }
 async function checkEditor(p,expected) {
   const current = expected.rooms.find(r=>r.id===expected.selectedId)
   assert.equal(await p.locator('#floor').inputValue(),expected.filters.floor)
   assert.equal(await p.locator('.segment[aria-pressed=true]').getAttribute('data-value'),expected.filters.status)
   assert.equal(await p.locator('#undo').isEnabled(),!!expected.undo)
   const visible = expected.rooms.filter(r => ['floor','status'].every(key=>expected.filters[key]==='all'||r[key]===expected.filters[key]))
   assert.equal(await p.locator('.room-button').count(),visible.length)
   if(!current) return assert.ok(await p.locator('#details').isHidden())
   assert.equal(await p.locator('#level').textContent(),current.floor)
   assert.equal(await p.locator('#name').textContent(),current.name)
   assert.equal(await p.locator('#status input:checked').inputValue(),current.status)
   assert.equal(await p.locator('#note').inputValue(),current.note.replace(/\r\n?/g,'\n'))
   const metrics = await p.evaluate(()=>{
     const inside = sel=>{
       const el = document.querySelector(sel)
       const r = el.getBoundingClientRect()
       const item = document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
       return (r.top>=0 && r.left>=0 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1 && el.contains(item))
     }
     const note = document.querySelector('#note')
     return {outside:['#level','#name','.choice:has(input:checked)','#note','#save','#next'].filter(sel=>!inside(sel)),x:scrollX,y:scrollY,over:document.documentElement.scrollWidth-innerWidth,scroll:note.scrollTop}
   })
   assert.deepEqual(metrics,{outside:[],x:0,y:0,over:0,scroll:0})
 }
 const desktop = await open(1440,900,'old')
 const phone = await open(320,568)
 let oldFile, handoff, newFile, edited
 await flow('Old → downloaded work → fresh phone', async()=>{
   await importFile(desktop,sample,shift)
   oldFile = await download(desktop,'old-evening',shift)
   await importFile(phone,oldFile,shift)
   await checkEditor(phone,shift)
   await phone.screenshot({path:'output/'+stage+'-tiny-handoff.png'})
   await download(phone,'new-unchanged',shift)
 })
 await flow('Old localStorage → new app on same origin → reload', async()=>{
   await desktop.goto(url+'new/')
   await checkEditor(desktop,shift)
   await desktop.reload()
   await checkEditor(desktop,shift)
   assert.deepEqual(await saved(desktop),shift)
 })
 await flow('Imported undo points at 303, selection was 3F lounge',async()=>{
   await desktop.locator('#undo').click()
   const undo = structuredClone(shift)
   Object.assign(undo.rooms.find(r=>r.id===undo.undo.id),undo.undo)
   undo.selectedId=undo.undo.id
   undo.undo=null
   assert.deepEqual(await saved(desktop),undo)
   await checkEditor(desktop,undo)
 })
 await flow('320×568 tap status + exact multiline Unicode + save and advance, wrap 3F', async()=>{
   edited=structuredClone(shift)
   const lounge=edited.rooms.find(r=>r.id==='f3-lounge')
   edited.undo={id:lounge.id,note:lounge.note,status:lounge.status}
   lounge.status='待修'
   lounge.note='  水杯 🥛（補 2 個） \n冷氣 «試運轉»  \n\n  '
   edited.selectedId='f3-301'
   await phone.locator('#status input[value="待修"]').tap()
   await phone.locator('#note').fill(lounge.note)
   assert.equal(await phone.locator('#next').textContent(),'儲存並下一間')
   await phone.locator('#next').tap()
   await checkEditor(phone,edited)
   assert.deepEqual(await saved(phone),edited)
   await phone.reload()
   await checkEditor(phone,edited)
   newFile=await download(phone,'phone-to-old',edited)
 })
 await flow('Downloaded edited phone file → old version import and undo',async()=>{
   await desktop.goto(url+'old/')
   await importFile(desktop,newFile,edited)
   await desktop.locator('#undo').click()
   assert.deepEqual(await saved(desktop),{...shift,undo:null})
   await desktop.goto(url+'new/')
   await checkEditor(desktop,{...shift,undo:null})
 })
 await flow('Dual filters, save keeps details when room leaves list, no-op preserves undo',async()=>{
   await desktop.locator('.segment[data-value="待檢"]').click()
   await desktop.locator('[aria-label="選取 3F 交誼廳"]').click()
   await desktop.locator('#status input[value="完成"]').check()
   await desktop.locator('#note').fill('新紀錄\\n\n   ☕  ')
   await desktop.locator('#save').click()
   handoff=structuredClone(shift)
   handoff.filters.status='待檢'
   const lounge=handoff.rooms.find(r=>r.id==='f3-lounge')
   handoff.undo={id:lounge.id,note:lounge.note,status:lounge.status}
   lounge.status='完成'
   lounge.note='新紀錄\\n\n   ☕  '
   await checkEditor(desktop,handoff)
   await desktop.locator('#save').click()
   assert.deepEqual(await saved(desktop),handoff)
   await desktop.reload()
   await checkEditor(desktop,handoff)
   assert.ok(await desktop.locator('#outside').isVisible())
 })
 await flow('Filtered-out current exported, tiny-screen import, next and undo',async()=>{
   const file=await download(desktop,'outside-filter',handoff)
   await importFile(phone,file,handoff)
   await checkEditor(phone,handoff)
   await phone.screenshot({path:'output/'+stage+'-outside.png'})
   await phone.locator('#next').tap()
   assert.equal((await saved(phone)).selectedId,'f3-301')
   await phone.locator('#undo').tap()
   assert.deepEqual(await saved(phone),{...shift,filters:{floor:'3F',status:'待檢'},undo:null})
 })
 await flow('Same-name rooms stay independent; persisted selection, status and floor',async()=>{
   await phone.locator('#floor').selectOption('2F')
   await phone.locator('.segment[data-value="待修"]').tap()
   await phone.locator('[aria-label="選取 2F 交誼廳"]').tap()
   await phone.locator('#note').fill('這是二樓')
   await phone.locator('#save').tap()
   await phone.reload()
   const actual=await saved(phone)
   assert.deepEqual(actual.filters,{floor:'2F',status:'待修'})
   assert.equal(actual.selectedId,'f2-lounge')
   assert.equal(actual.rooms.find(r=>r.id==='f2-lounge').note,'這是二樓')
   assert.deepEqual(actual.rooms.find(r=>r.id==='f3-lounge'),shift.rooms.at(-1))
   await checkEditor(phone,actual)
   await phone.locator('#prev').tap()
   assert.equal((await saved(phone)).selectedId,'f2-203')
 })
 await flow('Zero matches → undo + clear filters; no current imported',async()=>{
   const empty=structuredClone(shift)
   empty.rooms=empty.rooms.filter(r=>!(r.floor==='3F'&&r.status==='待修'))
   empty.filters.status='待修'
   empty.selectedId=null
   const file={name:'empty.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(empty))}
   await importFile(phone,file,empty)
   await checkEditor(phone,empty)
   assert.ok(await phone.locator('#empty').isVisible())
   await download(phone,'empty',empty)
   await phone.locator('#undo').tap()
   assert.equal((await saved(phone)).selectedId,'f3-303')
   assert.ok(await phone.locator('#outside').isVisible())
   await phone.locator('#clear').tap()
   assert.equal(await phone.locator('.room-button').count(),13)
 })
 await flow('Draft handling cancel, discard, and save before changing rooms',async()=>{
   await desktop.locator('#note').fill('暫存')
   await desktop.locator('#floor').selectOption('2F')
   await desktop.locator('#cancel').click()
   assert.equal(await desktop.locator('#floor').inputValue(),'3F')
   assert.equal(await desktop.locator('#note').inputValue(),'暫存')
   await desktop.locator('#floor').selectOption('2F')
   await desktop.locator('#discard').click()
   assert.equal((await saved(desktop)).rooms.at(-1).note,handoff.rooms.at(-1).note)
   await desktop.locator('#note').fill('應該保存')
   await desktop.locator('[aria-label="選取 2F 206"]').click()
   await desktop.locator('#keep').click()
   assert.equal((await saved(desktop)).rooms[1].note,'應該保存')
 })
 await flow('Direct static file opens offline with local styling, room controls and save',async()=>{
   const p=await desktop.context().newPage()
   await p.context().setOffline(true)
   await p.goto(require('node:url').pathToFileURL(path.join(__dirname,'../site/index.html')).href)
   await p.locator('#next').click()
   await p.locator('#note').fill('離線儲存')
   await p.locator('#save').click()
   await p.reload()
   assert.equal(await p.locator('#note').inputValue(),'離線儲存')
   await p.close()
 })
}

