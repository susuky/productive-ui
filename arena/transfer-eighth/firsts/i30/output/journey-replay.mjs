import {lab} from './lab.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const run=process.argv[2]||'journey'
const A="People · contacts",B="Capacity adjustment",C="Capacity review",D="Capacity · unrun"
const note="Two people called Alex Lin.\nCompare both emails · 聯絡資料"
const renameNote="Do not run until approved.\nNew maximum 待定\n<important>"
const people="SELECT name, email\nFROM people ORDER BY person_id;"
const dangerous="UPDATE workshops SET capacity = 999 WHERE workshop_id=11;"
const mutation="UPDATE workshops SET capacity = capacity + 7 WHERE workshop_id=11;\nCREATE VIEW capacity_report AS SELECT title, capacity FROM workshops WHERE workshop_id=11;"
const report="-- 木刻版畫 · Inés ⟡\nSELECT title, capacity, (SELECT COUNT(*) FROM confirmed_roster) AS confirmed\nFROM capacity_report;"
const extra=people+"\n\n-- Don't trim  "
const ext=report+"\n-- 待複查  "
const expected=[[A,extra,note],[D,dangerous,renameNote],[C,ext,"Updated figures"]]
await lab(async(root,make)=>{
async function exercise(w,h,source) {
 let {p,c,go,metrics,snap}=await make(w,h)
 const touch=w<500, errors=[];
 const watch=()=>p.on('pageerror',e=>errors.push(e.message))
 watch()
 const shot=async n=>{await p.waitForTimeout(185);await snap(run+'-'+n+'-'+w)}
 const text=async s=>p.locator(s).innerText()
 const ready=async()=>p.waitForSelector('.grid:not([inert])')
 const write=async sql=>{await go('#editor');await p.locator('#editor').fill(sql);assert.equal(await p.locator('#editor').evaluate(e=>e.value),sql)}
 const button=async s=>{if(touch)await go(s);else{await p.locator(s).focus();await p.keyboard.press('Enter')}}
 const fields=async (name,note)=>{await p.locator('#query-name').fill(name);await p.locator('#query-note').fill(note);await button('#submit-query')}
 const save=async (name,note)=>{await button('#save-query');await fields(name,note)}
 const choose=async name=>{if(touch)await go('#switch-query');await button('.query-item[aria-label="'+name+'"]')}
 const upload=async (s,file)=>{
  const pick=p.waitForEvent('filechooser')
  await button(s)
  await (await pick).setFiles(file)
 }
 const dl=async(s,extra='')=>{
  const next=p.waitForEvent('download')
  await button(s)
  const d=await next,file='output/'+run+'-'+w+'-'+extra+d.suggestedFilename()
  await d.saveAs(file)
  return file
 }
 const reopen=async()=>{
  await p.close()
  p=await c.newPage();watch();p.setDefaultTimeout(4000)
  go=s=>touch?p.locator(s).tap():p.locator(s).click()
  snap=n=>p.screenshot({path:'output/'+n+'.png'})
  await p.goto(root+'site/index.html')
  await ready()
 }
 const transfer=async file=>{
   await c.close()
   ;({p,c,go,metrics,snap}=await make(w,h));watch()
   await p.goto(root+'site/')
   await ready()
   assert.equal(await text('#editor'),'')
   await button('#files');await upload('#import-workspace',file)
   await p.waitForSelector('#workspace-menu',{state:'hidden'})
   assert.equal(await text('#editor'),ext)
   assert.equal(await text('#result'),'')
 }
 const query=async(sql)=>{await write(sql);await button('#execute');return await text('#result')}
 const assertContents=async()=>{
   await button('#execute')
   const received=await text('#result')
   assert.match(received,/木刻版畫\s+10\s+11/)
   console.log(w,'Received',received)
   await choose(A);assert.equal(await text('#editor'),extra);assert.equal(await text('#note-preview'),note)
   await choose(D);assert.equal(await text('#editor'),dangerous);assert.equal(await text('#note-preview'),renameNote)
   await choose(C);assert.equal(await text('#editor'),ext);assert.equal(await text('#note-preview'),'Updated figures')
 }
 try{
  await p.goto(root+'site/index.html'+(source==='hash'?'#fixtures/workshop.sqlite':''))
  await ready()
  if(source!=='hash'){
    if(touch)await button('#files')
    await upload('#toolbar label','input/fixtures/workshop.'+source)
  }
  await p.waitForSelector('#result td')
  console.log(w,'Initial',await metrics(),await text('#db-name'))
  assert.equal(await p.locator('#result tbody tr').count(),8)
  await button('#show-tables');await button('[data-arg="people"]')
  assert.match(await text('#result'),/email/)
  if(!touch){
    await write("SELECT 'Álex' AS preview;\n"+dangerous)
    await p.keyboard.press('Control+Home')
    await p.keyboard.press('Shift+End')
    await p.keyboard.press('Control+Enter')
    assert.match(await text('#result'),/Álex/)
    assert.match(await text('#editor'),/999/)
    await p.keyboard.press('Control+/')
    assert.match(await text('#result'),/workshops/)
    await p.keyboard.press('Escape')
    assert.equal(await p.evaluate(()=>document.activeElement.id),'execute')
    console.log(w,'Shortcut and selection OK')
  }
  await write(people);await save(A,note);await write(dangerous);await save(B,"Pending")
  await choose(A);assert.equal(await text('#editor'),people)
  await write(extra);await choose(B);assert.equal(await text('#editor'),dangerous)
  await button('#query-menu');await button('#edit-query');await fields(D,renameNote)
  await button('#query-menu');await button('#delete-query')
  assert.equal(await text('#editor'),extra)
  if(w===320)await shot('removed')
  await button('#undo');assert.equal(await text('#editor'),dangerous);assert.equal(await text('#note-preview'),renameNote)
  console.log(w,'Saved, switched, renamed, removed, restored')
  if(touch)await go('#switch-query')
  await button('#new-query')
  if(touch)await go('#copy-label');else await p.locator('#copy').press('Space')
  await fields(C,"Updated figures")
  assert.equal(await text('#editor'),'')
  await query(mutation)
  assert.equal(await text('#result'),'')
  assert.match(await query(report),/木刻版畫\s+10\s+11/)
  await write(ext)
  await shot('report')
  await reopen()
  assert.equal(await text('#editor'),ext)
  assert.equal(await text('#result'),'')
  await assertContents()
  console.log(w,'Reopened active draft, note, view, committed data')
  await button('#query-menu');const sql=await dl('#download-sql')
  assert.equal(await fs.readFile(sql,'utf8'),ext)
  if(touch)await go('#switch-query')
  await p.locator('#filter').fill('contacts')
  assert.equal(await p.locator('.query-item').count(),1)
  if(touch)await go('#library [data-close]')
  await button('#files')
  if(w===320)await shot('files')
  const file=await dl('#export-workspace')
  const obj=JSON.parse(await fs.readFile(file,'utf8'))
  assert.deepEqual(obj.queries.map(q=>[q.name,q.sql,q.note]),expected)
  assert.equal(obj.queries.find(q=>q.id===obj.activeQueryId).name,C)
  console.log(w,'Filtered export',file,'and SQL',sql)
  await transfer(file);await assertContents()
  if(touch){await go('#switch-query');if(w===320)await shot('picker');await go('#library [data-close]')}
  console.log(w,'Transferred and operated in clean profile')
  await query('UPDATE workshops SET capacity=12 WHERE workshop_id=11;')
  await write(ext)
  await button('#files');const copy=await dl('#export-workspace','continued-')
  await transfer(copy)
  await button('#execute')
  assert.match(await text('#result'),/木刻版畫\s+12\s+11/)
  console.log(w,'Second clean import received 12, 11. Errors',errors)
  assert.deepEqual(errors,[])
  return true
 } catch(e){
  console.log('FAILED',w,e.stack,await p.locator('body').innerText(), errors)
  await shot('failure')
  return false
 }finally{await c.close()}
}
const checks=await Promise.all([[1440,900,'hash'],[390,640,'sqlite'],[320,480,'sql']].map(a=>exercise(...a)))
if(!checks.every(Boolean))process.exitCode=1
})
