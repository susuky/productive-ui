const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const initial="SELECT title, count(*) AS seats\nFROM confirmed_roster\nGROUP BY title ORDER BY title;"
const changed="SELECT title, count(*) AS seats\nFROM confirmed_roster\nGROUP BY title ORDER BY seats DESC;"
const write="BEGIN;\nCREATE TABLE review(id INTEGER PRIMARY KEY, detail TEXT);\nINSERT INTO review VALUES(1, '已核對');\nUPDATE workshops SET capacity = capacity + 1 WHERE workshop_id = 11;\nCREATE VIEW studio_check AS SELECT detail, capacity FROM review, workshops WHERE workshop_id = 11;\nCOMMIT;"
const pending="-- 預約 / Inés & Eli <check>\nUPDATE workshops SET capacity=capacity+100 WHERE workshop_id=11;\nSELECT '紙燈籠' AS title;"
const note="Compare confirmed seats\n等待名單另查 · O'Neil"
const note2="週五重查\nOnly include confirmed bookings.\nCafé & 木刻"
const failures=[]
const run=process.argv[2]||'first'
require('./browser.cjs')(async({newPage,origin})=>{
 const extras=Promise.all([require('./isolated.cjs')({newPage,origin}),require('./download.cjs')({newPage,origin})]);
 for(const width of [1440,390,320]){
  const phone=width!==1440
  let p=await newPage(width)
  const url=origin+'/site/index.html'
  let step='setup'
  const sel=s=>p.locator(s).first()
  const active=()=>p.evaluate(()=>document.activeElement.id||document.activeElement.tagName+':'+document.activeElement.textContent.trim().slice(0,18))
  const key=k=>p.keyboard.press(k)
  async function reach(s,back=false){
   await sel(s).waitFor()
   for(let n=0;n<26;n++){
    if(await sel(s).evaluate(el=>el===document.activeElement))return
    if(await active()==='editor'&&!back)await key('Escape')
    else await key(back?'Shift+Tab':'Tab')
   }
   throw Error('Keyboard could not reach '+s+', active is '+await active())
  }
  async function act(s,back=false){
   if(phone)await sel(s).tap()
   else{await reach(s,back);await key('Enter')}
  }
  const val=s=>sel(s).innerText()
  async function input(s,text){
   if(phone){await sel(s).tap();await sel(s).fill(text)}
   else {await reach(s);await key('Control+a');await p.keyboard.insertText(text)}
  }
  async function setSQL(text){
   await input('#editor',text)
   assert.equal(await val('#editor'),text)
  }
  async function execute(){
   if(phone)await act('#execute')
   else {await reach('#editor');await key('Control+Enter')}
   await p.waitForTimeout(125)
   const status=await val('#status')
   assert.match(status,/rows, took/)
  }
  async function create(name,description){
   await act('[data-new]:visible',true)
   await input('#query-name',name)
   await input('#query-description',description)
   await act('#save-query')
   await p.locator('#query-dialog').waitFor({state:'hidden'})
   assert.equal(await val(phone?'#switch-query span':'#query-title'),name)
   assert.equal(await val('#result'),'')
  }
  async function switchTo(name){
   if(phone)await act('#switch-query')
   await act('#query-list button[aria-label="'+name+'"]',true)
   assert.equal(await val('#result'),'')
  }
  async function openFiles(){
   if(phone)await act('#files')
  }
  async function choose(selector,filename,back=false){
   const [chooser]=await Promise.all([p.waitForEvent('filechooser'),act(selector,back)])
   await chooser.setFiles(filename)
  }
  async function save(s,back=false){
   const [download]=await Promise.all([p.waitForEvent('download'),act(s,back)])
   const filename=path.resolve('output',width+'-'+download.suggestedFilename())
   await download.saveAs(filename)
   return filename
  }
  async function size(){
   const actual=await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.language,navigator.maxTouchPoints>0])
   assert.deepEqual(actual,[width,({1440:900,390:640,320:480})[width],width,1,'en-US',phone])
   return actual
  }
  const shot=async title=>{await p.waitForTimeout(230);return p.screenshot({path:'output/'+run+'-'+width+'-'+title+'.png'})}
  try {
   await p.goto(url)
   await p.locator('#db-name.ready').waitFor()
   console.log('Viewport',await size())
   step='native toolbar upload'
   await openFiles()
   const ext=width===390?'sql':'sqlite'
   if(phone)await choose('#toolbar label','site/fixtures/workshop.'+ext)
   else{
    const [chooser]=await Promise.all([p.waitForEvent('filechooser'),key('Control+o')])
    await chooser.setFiles('site/fixtures/workshop.sqlite')
   }
   await p.locator('#result tbody tr:nth-child(8)').waitFor()
   assert.match(await val('#result'),/林若晴/)
   assert.equal(await val('#db-name'),'workshop.'+ext)
   console.log('native',ext,await val('#status'))
   if(!phone){
    step='selection and keyboard'
    await setSQL("SELECT 42 AS chosen;\nSELECT missing FROM bad;")
    await key('Control+Home');await key('Shift+End')
    assert.equal(await p.evaluate(()=>getSelection().toString()).then(s=>s.trim()),'SELECT 42 AS chosen;')
    await execute()
    assert.match(await val('#result'),/42/)
    assert.match(await val('#editor'),/SELECT missing/)
   }
   step='create draft 1'
   await setSQL(initial)
   await create("Attendance",note)
   assert.equal(await val('#editor'),initial)
   step='create draft 2 and execute'
   await setSQL(write)
   await create('Commit changes','One extra seat')
   await execute()
   assert.match(await val('#status'),/0 rows/)
   step='switch to original and edit'
   await switchTo('Attendance')
   assert.equal(await val('#editor'),initial)
   await setSQL(changed)
   await act('#edit-query',true)
   assert.equal(await sel('#query-description').inputValue(),note)
   await input('#query-name','Confirmed by class')
   await input('#query-description',note2)
   await act('#save-query')
   await switchTo('Commit changes')
   assert.equal(await val('#editor'),write)
   step='third draft, no execution'
   await setSQL(pending)
   await create('Pending · 紙燈籠','Do not run')
   await switchTo('Confirmed by class')
   assert.equal(await val('#editor'),changed)
   await act('#query-note summary',true)
   assert.equal(await val('#query-note div'),note2)
   await execute()
   assert.match(await val('#result'),/木刻版畫/)
   await size()
   if(width!==320)await shot('roster')
   step='remove and undo'
   await switchTo('Commit changes')
   assert.equal(await val('#editor'),write)
   await act('#edit-query',true)
   await act('#remove-query')
   assert.equal(await p.locator('#query-list button').count(),3)
   await act('#undo')
   assert.equal(await val('#editor'),write)
   assert.equal(await p.locator('#query-list button').count(),4)
   await switchTo('Pending · 紙燈籠')
   assert.equal(await val('#editor'),pending)
   console.log('PASS selection, multiple named drafts, multiline note, rename, switch, committed mutation, undo')
   step='local reopen in same browser, no fragment'
   const old=p
   p=await old.context().newPage()
   p.setDefaultTimeout(4000)
   await old.close()
   await p.goto(url)
   await p.locator('#db-name.ready').waitFor()
   assert.equal(await val('#editor'),pending)
   assert.equal(await val('#result'),'')
   step='export SQL and JSON'
   const sqlFile=await save('#download-sql')
   assert.equal(fs.readFileSync(sqlFile,'utf8'),pending)
   await openFiles()
   const jsonFile=await save('#export-workspace',true)
   const data=JSON.parse(fs.readFileSync(jsonFile,'utf8'))
   assert.equal(data.queries.length,3)
   assert.deepEqual(data.queries.map(q=>q.sql),[changed,write,pending])
   assert.equal(data.queries[0].note,note2)
   assert.equal(data.activeId,data.queries[2].id)
   assert.equal(data.database.name,'workshop.'+ext)
   console.log('PASS local reopen + files',path.basename(sqlFile),path.basename(jsonFile),data.database.sqliteBase64.length)
   await p.context().close()
   step='new context import'
   p=await newPage(width)
   await p.goto(url)
   await p.locator('#db-name.ready').waitFor()
   assert.equal(await val('#editor'),'')
   await openFiles()
   await choose('#open-workspace',jsonFile,true)
   await p.getByText(/Opened workshop/).waitFor()
   assert.equal(await val('#editor'),pending)
   assert.equal(await val('#result'),'')
   if(width===320){await act('#switch-query');await size();await shot('switch');await act('#queries [data-close]')}
   step='malformed import preserves live edits'
   await openFiles()
   await choose('#open-workspace',{name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{"bad":true}')},true)
   await p.getByText(/Could not open workspace/).waitFor()
   assert.equal(await val('#editor'),pending)
   await act('#dismiss')
   await switchTo('Confirmed by class')
   assert.equal(await val('#editor'),changed)
   await act('#query-note summary',true)
   assert.equal(await val('#query-note div'),note2)
   await execute()
   assert.match(await val('#result'),/木刻版畫/)
   step='schema and new view'
   if(phone)await act('#show-tables')
   else await key('Control+/')
   assert.match(await val('#result'),/bookings/)
   await act('[data-arg="review"]')
   assert.match(await val('#result'),/detail/)
   await switchTo('Scratch')
   await setSQL('SELECT * FROM studio_check;')
   await execute()
   assert.match(await val('#result'),/已核對\s+4\b/)
   await size()
   console.log('PASS clean import, malformed import, saved view, schema, confirmed_roster, capacity==4 (unrun draft unchanged)')
   step='settings + back + refresh'
   await openFiles()
   await act('#toolbar a[href="settings.html"]',true)
   await p.locator('#settings').waitFor()
   await p.getByText('← back').waitFor()
   await act('a[href^="javascript"]')
   await p.locator('#db-name.ready').waitFor()
   assert.equal(await val('#editor'),'SELECT * FROM studio_check;')
   await p.reload()
   await p.locator('#db-name.ready').waitFor()
   await execute()
   assert.match(await val('#result'),/已核對\s+4\b/)
   console.log('PASS settings, return, reload, run on imported DB',width)
  } catch(e){
   failures.push([width,step,e.message])
   console.error('FAIL',width,step,e,await active().catch(()=>'?'))
   await shot('failure').catch(()=>{})
  } finally {await p.context().close()}
 }
 await extras;
 if(failures.length){console.log('Failed',failures.map(f=>f.slice(0,2)));process.exitCode=1}
})
