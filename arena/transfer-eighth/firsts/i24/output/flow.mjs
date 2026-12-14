import {run} from './host.mjs'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const label=process.argv[2]||'first'
const mainName='預約 · Alex Lin'
const firstNote='Alex Lin, person 2\n木刻版畫 · email ends n'
const secondNote="Don't run automatically.\nCafé · 調整付款"
const firstSQL="SELECT person_id, email FROM people WHERE name='Alex Lin' ORDER BY person_id;"
const firstEdit=firstSQL+"\n-- both bookings retained"
const pending="UPDATE bookings SET paid_twd=paid_twd+1 WHERE booking_id=102;\n-- 未執行 • <tag> & 'Café'"
const setup="BEGIN; CREATE TABLE receipts(seq INTEGER PRIMARY KEY, label TEXT); INSERT INTO receipts VALUES (7,'紙燈籠'); UPDATE bookings SET paid_twd=931 WHERE booking_id=101; COMMIT;"
const check="SELECT (SELECT count(*) FROM confirmed_roster) AS people, (SELECT label FROM receipts WHERE seq=7) AS label, (SELECT paid_twd FROM bookings WHERE booking_id=101) AS changed, (SELECT paid_twd FROM bookings WHERE booking_id=102) AS untouched;"
const R1='11\t紙燈籠\t931\t900'
const R2='11\t紙燈籠\t931\t901'
await run(async({open,origin})=>{
 const rows=[]
 for(const w of [1440,390,320]){
 const phone=w!==1440
 const source=w===390?'workshop.sql':'workshop.sqlite'
 let p=await open(w,'site/index.html')
 const el=s=>p.locator(s)
 const key=k=>p.keyboard.press(k)
 async function nav(s){
  for(let i=0;i<45;i++){
    if(await p.evaluate(s=>document.activeElement.matches(s),s))return
    await key(await p.evaluate(()=>document.activeElement.id==='editor')?'Escape':'Tab')
  }
  throw Error('Keyboard path failed '+s+' active '+await p.evaluate(()=>document.activeElement.outerHTML.slice(0,100)))
 }
 async function act(s){
  if(phone) await el(s).tap()
  else {await nav(s);await key('Enter')}
 }
 async function replace(sql){
    if(phone) await el('#editor').tap()
    else await nav('#editor')
    await key('Control+a')
    await p.keyboard.insertText(sql)
    assert.equal(await el('#editor').evaluate(e=>e.value),sql)
 }
 const runQuery=async()=>{
   if(phone) await el('#execute').tap()
   else await key('Control+Enter')
 }
 const value=()=>el('#editor').evaluate(e=>e.value)
 async function select(n){
  if(phone) await act('#choose')
  await act('#queries button:nth-child('+n+')')
 }
 async function name(s){
  await el('#naming[open]').waitFor()
  await key('Control+a')
  await p.keyboard.insertText(s)
  if(phone) await act('#naming .primary')
  else await key('Enter')
  await el('#naming[open]').waitFor({state:'detached'})
 }
 async function saveAs(s){
  if(phone) await act('#save-query')
  else await key('Control+Shift+s')
  await name(s)
 }
 async function writeNote(s){
  if(!await el('#note').isVisible())await act('#note-button')
  if(phone)await el('#note').tap()
  else await nav('#note')
  await key('Control+a')
  await p.keyboard.insertText(s)
  assert.equal(await el('#note').inputValue(),s)
 }
 async function download(btn,path){
  await act('#workspace')
  const d=p.waitForEvent('download',{timeout:9000})
  await act(btn)
  const file=await d
  await file.saveAs(path)
  console.log(w,'downloaded',file.suggestedFilename())
 }
 async function fileOpen(path,workspace=false){
  if(phone||workspace) await act('#workspace')
  const chooser=p.waitForEvent('filechooser',{timeout:9000})
  if(workspace)await act('#import')
  else if(phone)await act('#toolbar button:first-child')
  else await key('Control+o')
  await (await chooser).setFiles(path)
 }
 const snap=name=>p.screenshot({path:'output/'+label+'-'+w+'-'+name+'.png'})
 try{
   await fileOpen('site/fixtures/'+source)
   await el('#result tbody tr:nth-child(8)').waitFor()
   console.log(w,'file',await el('#db-name').innerText())
   await replace(setup)
   await runQuery()
   assert.match(await el('#status').innerText(),/0 rows/)
   await replace(firstSQL)
   await saveAs('People')
   await writeNote(firstNote)
   await act('#options')
   await act('#rename')
   await name(mainName)
   await saveAs('試算 · fee')
   assert.equal(await value(),firstSQL)
   await replace(pending)
   await writeNote(secondNote)
   await select(1)
   assert.equal(await value(),firstSQL)
   assert.equal(await el('#note').inputValue(),firstNote)
   await replace(firstEdit)
   await select(2)
   assert.equal(await value(),pending)
   assert.equal(await el('#note').inputValue(),secondNote)
   assert.equal(await el('#result').innerText(),'')
   console.log(w,'named, renamed, switched, preserved both edited SQL and notes')
   await act('#options');await act('#remove')
   assert.equal(await value(),firstEdit)
   await replace(firstEdit+'!')
   await act('#undo')
   assert.equal(await value(),pending)
   await select(1)
   assert.equal(await value(),firstEdit+'!')
   await select(2)
   if(phone)await act('#choose')
   await act('#new')
   await name('Audit')
   assert.equal(await value(),'')
   await replace(check)
   await runQuery()
   assert.equal(await el('#result tbody').innerText(),R1)
   console.log(w,'Undo preserved newer neighbor; view, CREATE and UPDATE committed',R1)
   await p.waitForTimeout(170)
   await snap('active')
   if(phone){await act('#choose');await snap('picker');await act('#close-list')}
   await select(2)
   if(phone)await act('#workspace')
   await act('a[href="settings.html"]')
   await p.waitForURL('**/settings.html')
   await act('a[href*="history"]')
   await el('#db-name.ready').waitFor()
   assert.equal(await value(),pending)
   await p.goto(origin+'/site/index.html')
   await el('#db-name.ready').waitFor()
   assert.equal(await value(),pending)
   assert.equal(await el('#note').inputValue(),secondNote)
   assert.equal(await el('#result').innerText(),'')
   await select(3)
   assert.equal(await value(),check)
   await runQuery()
   assert.equal(await el('#result tbody').innerText(),R1)
   await select(2)
   console.log(w,'settings, no-fragment return, database and selected draft OK')
   const json='output/'+label+'-'+w+'.json'
   const sql='output/'+label+'-'+w+'.sql'
   await download('#download',sql)
   assert.equal(await readFile(sql,'utf-8'),pending)
   await download('#export',json)
   const raw=JSON.parse(await readFile(json,'utf-8'))
   assert.deepEqual(raw.queries.map(q=>[q.name,q.sql,q.note]),[[mainName,firstEdit+'!',firstNote],['試算 · fee',pending,secondNote],['Audit',check,'']])
   assert.equal(raw.activeId,raw.queries[1].id)
   await p.context().close()
   p=await open(w,'site/index.html')
   await fileOpen(json,true)
   await el('#queries button:nth-child(3)').waitFor({state:'attached'})
   assert.equal(await value(),pending)
   assert.equal(await el('#note').inputValue(),secondNote)
   assert.equal(await el('#result').innerText(),'')
   await select(3)
   await runQuery()
   assert.equal(await el('#result tbody').innerText(),R1)
   await select(2)
   if(phone)await act('#execute')
   else await key('Control+Enter')
   assert.match(await el('#status').innerText(),/0 rows/)
   await select(3)
   await runQuery()
   assert.equal(await el('#result tbody').innerText(),R2)
   console.log(w,'fresh import + native execution only after explicit Run',R2)
   const second='output/'+label+'-'+w+'-continued.json'
   await download('#export',second)
   await p.context().close()
   p=await open(w,'site/index.html')
   await fileOpen(second,true)
   await el('#queries button:nth-child(3)').waitFor({state:'attached'})
   await runQuery()
   assert.equal(await el('#result tbody').innerText(),R2)
   if(phone)await act('#show-tables')
   else await key('Control+/')
   await act('[data-arg="bookings"]')
   assert.match(await el('#result').innerText(),/paid_twd/)
   console.log('PASS',w,'second handoff + native schema')
   rows.push(w)
 } catch (e) {
   console.log('FAIL',w,e.message,e.stack,await p.locator('body').innerText())
   await snap('failure')
 } finally {await p.context().close()}
 }
 assert.equal(rows.length,3)
})
