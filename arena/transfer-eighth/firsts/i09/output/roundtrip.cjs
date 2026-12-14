const memberSQL = "SELECT name, email FROM people ORDER BY person_id;"
const editSQL = "BEGIN; UPDATE bookings SET paid_twd=901 WHERE booking_id=101; CREATE VIEW full_price AS SELECT * FROM confirmed_roster WHERE paid_twd=901; COMMIT;"
const pendingSQL = "UPDATE bookings SET paid_twd=222 WHERE booking_id=101;\n-- 實驗 / Café · Eli O'Neil"
const rosterSQL = "SELECT title, name, paid_twd FROM full_price;"
const nameA = "Members"
const nameB = "Draft update"
const nameC = "Roster · 版畫"
const noteA = "Email both Alex Lins\nUse person_id to tell them apart."
const noteB = "未執行 SQL\nDouble-check with Mina."
const noteC = "New amount after adjustment.\nCounts confirmed bookings only."
require('./browser.cjs')(async ({page,base,root,assert,fs,path})=>{
const output = file => path.join(__dirname,file)
for (const width of (process.argv.length>2 ? process.argv.slice(2).map(Number) : [1440,390,320])){
  const mobile = width < 500
  const source = width===390 ? 'workshop.sql' : 'workshop.sqlite'
  let p = await page(width)
  function observe(){
    p.on('pageerror',e=>console.error('pageerror',e))
    p.on('dialog',async d=>{console.log('dialog',d.message());await d.accept()})
    p.on('console',m=>{if(m.type()==='error') console.error('console error',m.text())})
  }
  observe()
  const el=sel=>p.locator(sel)
  const key=k=>p.keyboard.press(k)
  const text=sel=>el(sel).innerText()
  async function focus(sel,reverse=false){
    if(mobile) return el(sel).tap()
    let trace=[]
    for(let i=0;i<38;i++){
      const [matched,identity,isEditor]=await p.evaluate(sel=>[document.activeElement.matches(sel),document.activeElement.id||document.activeElement.className||document.activeElement.textContent.substring(0,20),document.activeElement.matches('#editor')],sel)
      if(matched)return
      trace.push(identity)
      await key(reverse?'Shift+Tab':isEditor?'Escape':'Tab')
    }
    throw new Error("Keyboard could not reach "+sel+" starting at "+trace.join(" → "))
  }
  async function use(sel,reverse=false){
    await focus(sel,reverse)
    if(!mobile)await key('Enter')
  }
  async function enter(sel,value){
    await focus(sel)
    if(mobile) await el(sel).fill(value)
    else {await key('Control+a');await p.keyboard.insertText(value)}
  }
  async function choose(selector,file){
    const wait=p.waitForEvent('filechooser')
    if(selector==='shortcut')await key('Control+o')
    else await use(selector)
    const picker=await wait
    await picker.setFiles(file)
  }
  async function download(selector,name){
    const wait=p.waitForEvent('download')
    await use(selector)
    const d=await wait
    console.log('download',d.suggestedFilename())
    await d.saveAs(output(name))
    return fs.readFileSync(output(name),'utf8')
  }
  async function ready(){
    await el('.db-name.ready').waitFor()
    await el('#local-state.saved').waitFor({state:'attached'})
  }
  async function saveName(name){
    await enter('#query-name',name)
    if(mobile)await use('#submit-name')
    else await key('Enter')
    await el('#query-dialog').waitFor({state:'hidden'})
    assert.equal(await text('#query-title'),name)
  }
  async function rename(name){
    await use('#edit-query',true)
    await saveName(name)
  }
  async function create(name,blank=false){
    await use(mobile?'.querybar .create':'#sidebar .create',true)
    if (blank){
        if (mobile) await use('[value="blank"]')
        else {await key('Tab');await key('ArrowRight')}
    }
    await saveName(name)
  }
  async function addNote(value){
    await use('#toggle-note',true)
    await enter('#note',value)
  }
  async function switchTo(id){
    if (mobile) await use('#show-queries')
    await use('#query-list button[data-id="'+id+'"]',true)
  }
  async function run(){
    if(mobile) await use('#execute')
    else {await focus('#editor');await key('Control+Enter')}
  }
  async function checkDraft(name,sql,note){
    assert.equal(await text('#query-title'),name)
    assert.equal(await text('#editor'),sql)
    assert.equal(await el('#note').inputValue(),note)
  }
  try {
    console.log('\n'+width,source,mobile?'touch':'keyboard')
    await p.goto(base+'site/index.html')
    await ready()
    await choose(mobile?'#toolbar label':'shortcut',path.join(root,'site/fixtures',source))
    await el('#result tbody').waitFor()
    assert.equal(await el('#result tbody tr').count(),8)
    assert.equal(await text('#db-name'),source)
    await p.check('Opened via file picker')
    if(mobile) await use('#show-tables')
    else await key('Control+/')
    await use('[data-arg=workshops]')
    assert.match(await text('#result'),/fee_twd/)
    console.log('Schema works')
    if (!mobile){
       await enter('#editor',"SELECT 19 AS selected_only;\nUPDATE bookings SET paid_twd=0;")
       await key('Control+Home'); await key('Shift+End'); await key('Control+Enter')
       assert.equal(await text('#result tbody'),'19')
       console.log('Selected SQL ran in original editor')
    }
    await enter('#editor',memberSQL)
    await rename('People')
    await addNote(noteA)
    await rename(nameA)
    await run()
    assert.equal(await el('#result tbody tr').count(),8)
    await create(nameB)
    assert.equal(await text('#editor'),memberSQL)
    await enter('#editor',editSQL)
    await run()
    assert.match(await text('#status'),/0 rows/)
    await enter('#editor',pendingSQL)
    await addNote(noteB)
    await create(nameC,true)
    assert.equal(await text('#editor'),'')
    await enter('#editor',rosterSQL)
    await addNote(noteC)
    await run()
    console.log('View reads', await text('#result'))
    assert.match(await text('#result'),/901/)
    await p.check('3 drafts, one multiline update not run')
    await p.locator('#status:not([style*=opacity])').waitFor()
    await p.shot(width+'-work')
    await switchTo(1)
    await checkDraft(nameA,memberSQL,noteA)
    await switchTo(2)
    await checkDraft(nameB,pendingSQL,noteB)
    assert.equal(await text('#result'),'')
    await use('#remove-query',true)
    assert.equal(await text('#query-count'),'2')
    await use('#undo-remove')
    await checkDraft(nameB,pendingSQL,noteB)
    assert.equal(await text('#query-count'),'3')
    console.log('Switched, removed and restored')
    await ready()
    await p.goto(base+'site/index.html')
    await ready()
    await checkDraft(nameB,pendingSQL,noteB)
    assert.equal(await text('#db-name'),source)
    assert.equal(await text('#result'),'')
    const sql=await download('#download-query',width+'-active.sql')
    assert.equal(sql,pendingSQL)
    if(mobile)await use('#show-queries')
    await enter('#filter',nameA)
    assert.equal(await el('#query-list button').count(),1)
    if(mobile) {
        await p.shot(width+'-filtered')
        await use('#hide-queries')
    }
    await use('#workspace-actions',true)
    const file=width+'-workspace.json'
    const data=JSON.parse(await download('#export-workspace',file))
    assert.equal(data.queries.length,3)
    assert.equal(data.currentId,2)
    assert.deepEqual(data.queries.map(q=>[q.name,q.sql,q.note]),[[nameA,memberSQL,noteA],[nameB,pendingSQL,noteB],[nameC,rosterSQL,noteC]])
    console.log('Reopened, downloaded active SQL and all queries under filter', data.database.name, Buffer.from(data.database.base64,'base64').length)
    await p.context().close()
    p=await page(width)
    observe()
    await p.goto(base+'site/')
    await ready()
    await use('#workspace-actions',true)
    await choose('#import-workspace',output(file))
    await p.getByText(nameB,{exact:true}).first().waitFor({state:'attached'})
    await checkDraft(nameB,pendingSQL,noteB)
    await switchTo(3)
    await checkDraft(nameC,rosterSQL,noteC)
    await run()
    assert.match(await text('#result'),/901/)
    await p.check('SQL works after real file import into clean context')
    await switchTo(1)
    await checkDraft(nameA,memberSQL,noteA)
    await run()
    assert.equal(await el('#result tbody tr').count(),8)
    if(mobile) await use('#workspace-actions')
    await use('a[href="settings.html"]',true)
    await el('#settings').waitFor()
    await use('a[href^="javascript:"]')
    await ready()
    await checkDraft(nameA,memberSQL,noteA)
    await p.check('Settings and back')
    await p.context().close()
    console.log('PASS',width)
  } catch (err) {
    console.log('Failure at',await p.url(),await p.locator('body').innerText().catch(()=>''))
    await p.shot('failure-'+width+'-'+Date.now()).catch(()=>{})
    throw err
  }
}
})
