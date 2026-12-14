const run=require('./harness.cjs'),assert=require('node:assert/strict')
const attempt=process.argv[2]||'initial'
const people="SELECT name, email FROM people ORDER BY person_id;"
const roster="SELECT title, SUM(paid_twd) AS paid\nFROM confirmed_roster\nGROUP BY title ORDER BY paid DESC;"
const mutation="BEGIN; UPDATE bookings SET paid_twd=912 WHERE booking_id=101; CREATE TABLE local_edits(msg TEXT); INSERT INTO local_edits VALUES('木刻🌱'); CREATE VIEW edited AS SELECT * FROM local_edits; COMMIT;"
const sentinel="  -- 不執行 café 🌿\nUPDATE bookings SET paid_twd=7000\nWHERE booking_id=101;  "
const note="第一行 Café\nSecond line <book> & 'quoted'"
const title="座位與收入 / Seats & fees"
const verify="SELECT (SELECT count(*) FROM people) AS people, (SELECT count(*) FROM workshops) AS workshops, (SELECT count(*) FROM bookings) AS bookings, (SELECT count(*) FROM confirmed_roster) AS confirmed, (SELECT paid_twd FROM bookings WHERE booking_id=101) AS paid, (SELECT msg FROM edited) AS change;"
run('site',async({open,url,fs})=>{
 const reports=[]
 for (const [w,h] of [[1440,900],[390,640],[320,480]]) {
   const touch=w<500, start=Date.now(), report={w,h,touch,checked:[],errors:[]}
   const checked=(x)=>{report.checked.push(x);console.log(w,x)}
   let p, k, context
   async function startPage(page){
     p=page;k=p.keyboard;context=p.context()
     p.on('pageerror',error=>report.errors.push(error.message))
     await p.goto(url+'index.html')
     await p.waitForSelector('#local-state:not(:empty)')
     report.viewport=await p.evaluate(()=>({innerWidth,innerHeight,outerWidth:document.documentElement.scrollWidth,scale:devicePixelRatio,touch:navigator.maxTouchPoints,lang:navigator.language}))
   }
   const val=selector=>p.locator(selector).innerText()
   const editor=async expected=>assert.equal(await val('#editor'),expected)
   const ready=selector=>p.waitForSelector(selector)
   const noOverflow=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
   const snap=async name=>{await noOverflow();await p.waitForTimeout(115);await p.screenshot({path:'output/'+attempt+'-'+w+'-'+name+'.png'})}
   async function focus(selector,back=false){
     if(touch)return p.tap(selector)
     let travel=[]
     for(let i=0;i<32;i++){
       const now=await p.evaluate(selector=>{
          const el=document.activeElement
          return el.matches(selector)?'found':el.id||el.tagName+':'+el.innerText.slice(0,16)
       },selector)
       if(now==='found')return
       travel.push(now)
       await k.press(back?'Shift+Tab':now==='editor'?'Escape':'Tab')
     }
     throw Error('Cannot tab to '+selector+' via '+travel.join('|'))
   }
   async function press(selector,back=false){
     await focus(selector,back)
     if(!touch)await k.press('Enter')
   }
   async function fill(selector,str,back=false){
     await focus(selector,back)
     if(touch)await p.locator(selector).fill(str)
     else {await k.press('Control+a'); await k.insertText(str)}
   }
   async function typeSQL(sql){await fill('#editor',sql);await editor(sql)}
   async function execute(sql){await typeSQL(sql);if(touch)await press('#execute');else await k.press('Control+Enter')}
   async function nameQuery(title,notes,edit=false){
     await press(edit?'#edit-query':'#create-query',true)
     await fill('#query-name',title);await fill('#query-note',notes)
     await press('#submit-query')
     assert.equal(await p.locator('#active-title').textContent(),title)
   }
   async function switchTo(num){
     if(touch)await press('#choose-query')
     await press('#query-list button:nth-child('+num+')',true)
   }
   async function chooseFile(selector,path){
     const chooser=p.waitForEvent('filechooser',{timeout:5000}).catch(e=>e)
     await press(selector)
     const picker=await chooser
     if(picker instanceof Error)throw picker
     await picker.setFiles(path)
   }
   async function saveDownload(selector,path){
     const download=p.waitForEvent('download',{timeout:5000}).catch(e=>e)
     await press(selector)
     const item=await download
     if(item instanceof Error)throw item
     await item.saveAs(path)
     return item.suggestedFilename()
   }
   try{
     await startPage(await open(w,h))
     checked('actual viewport '+JSON.stringify(report.viewport))
     const source=w===390?'workshop.sql':'workshop.sqlite'
     if(touch)await press('#workspace-toggle')
     await chooseFile('#toolbar label','site/fixtures/'+source)
     await ready('#result td')
     assert.equal(await p.locator('#result tbody tr').count(),8)
     checked('native open file '+source+' and first table')
     await execute(mutation)
     assert.match(await val('#status'),/0 rows/)
     await execute(people)
     assert.match(await val('#result'),/ruo@lantern.example/)
     checked('commit, table, view, native run')
     await nameQuery('Contacts','Contact list')
     await nameQuery('Income','Schedules')
     await editor(people)
     await typeSQL(roster)
     await nameQuery(title,note,true)
     await editor(roster)
     assert.equal(await p.textContent('#note-preview'),note)
     await nameQuery('Proposed adjustments','Before the final review')
     await editor(roster)
     await typeSQL(sentinel)
     await switchTo(1)
     await editor(people)
     await switchTo(3)
     await editor(sentinel)
     checked('create from current text, rename, multiline note, switch unrun edits')
     await press('#edit-query',true)
     if(w===320)await snap('edit')
     await press('#remove-query')
     await press('#undo')
     await editor(sentinel)
     await switchTo(2)
     await editor(roster)
     assert.equal(await p.textContent('#note-preview'),note)
     checked('remove and undo, preserved independent draft and note')
     if(touch)await press('#execute')
     else await k.press('Control+Enter')
     assert.match(await val('#result'),/2712/)
     if(w===1440)await snap('roster')
     if(w===390){await press('#choose-query');await snap('switch');await press('#close-queries')}
     await switchTo(3)
     await editor(sentinel)
     if(touch)await press('#workspace-toggle')
     await press('#toolbar a[href="settings.html"]')
     await p.waitForURL('**/settings.html')
     await noOverflow()
     await press('a[href^="javascript:history"]')
     await ready('#local-state:not(:empty)')
     await editor(sentinel)
     checked('keyboard/touch settings and back')
     await p.close()
     await startPage(await context.newPage())
     await editor(sentinel)
     assert.equal(await p.textContent('#active-title'),'Proposed adjustments')
     assert.equal(await val('#result'),'')
     checked('closed tab, reopened index, actual selected query, no result replay')
     if(touch)await press('#choose-query')
     await fill('#query-search','Contacts',true)
     assert.equal(await p.locator('#query-list button').count(),1)
     if(touch)await press('#close-queries')
     const path='output/'+attempt+'-'+w
     await press('#workspace-toggle')
     const filename=await saveDownload('#export-workspace',path+'.json')
     const workspace=JSON.parse(await fs.readFile(path+'.json','utf8'))
     assert.equal(workspace.queries.length,3)
     assert.equal(workspace.queries[0].sql,people)
     assert.equal(workspace.queries[1].sql,roster)
     assert.equal(workspace.queries[1].note,note)
     assert.equal(workspace.queries[2].sql,sentinel)
     assert.equal(workspace.activeQueryId,workspace.queries[2].id)
     checked('export '+filename+' while filtered, 3 full queries, active ID, notes, SQL')
     const sqlname=await saveDownload('#download-query',path+'.sql')
     assert.equal(await fs.readFile(path+'.sql','utf8'),sentinel)
     checked('UTF-8 download '+sqlname+' exact including surrounding whitespace')
     await context.close()
     await startPage(await open(w,h))
     await editor('')
     await press('#workspace-toggle')
     await chooseFile('#open-workspace',path+'.json')
     await p.waitForFunction(()=>document.querySelector('#active-title').innerText==='Proposed adjustments' || document.querySelector('#active-title').textContent==='Proposed adjustments')
     await editor(sentinel)
     assert.equal(await val('#result'),'')
     await switchTo(2)
     await editor(roster)
     assert.equal(await p.textContent('#note-preview'),note)
     await switchTo(1)
     await editor(people)
     await execute(verify)
     assert.deepEqual(await p.locator('#result td').allTextContents(),['8','5','17','11','912','木刻🌱'])
     checked('clean browser context imported genuine file. 8 people, 5 workshops, 17 bookings, 11 confirmed, committed fee 912, added view 木刻🌱, no unintended write')
     await press('#show-tables')
     await press('button[data-arg="bookings"]')
     assert.match(await val('#result'),/paid_twd/)
     await editor(verify)
     checked('native table schema and intact editor')
     await switchTo(2)
     await editor(roster)
     await execute(roster)
     await noOverflow()
     if(w===320)await snap('imported')
     assert.equal(report.errors.length,0)
     report.passed=true
   }catch(e){
     report.passed=false
     report.error=e.stack
     console.log('FAILED',w,e.stack,report.errors)
     console.log(await p.locator('body').innerText().catch(()=>'')); await p.screenshot({path:'output/'+attempt+'-'+w+'-failure.png'}).catch(()=>{})
   }finally{
     await context?.close()
     report.elapsed=(Date.now()-start)/1000
     reports.push(report)
   }
 }
 await fs.writeFile('output/'+attempt+'-checks.json',JSON.stringify(reports,null,2))
 if(reports.some(x=>!x.passed))process.exitCode=1
})
