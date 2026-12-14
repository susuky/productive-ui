const env=require('./env.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const attempt=process.argv[2]||'a'
const folder='output/'+attempt
fs.mkdirSync(folder,{recursive:true})
const roster='SELECT title, name, paid_twd\nFROM confirmed_roster\nORDER BY workshop_id, person_id;'
const rosterEdited=roster+'\n-- 檢查 Café <roster> & 手作'
const future="-- 未執行\n\nINSERT INTO people VALUES (55, 'Do not run', 'draft@example.org');\n"
const update="UPDATE workshops SET capacity=9 WHERE workshop_id=12;\nCREATE TABLE audit_log(entry TEXT);\nINSERT INTO audit_log VALUES ('updated');\nCREATE VIEW new_view AS SELECT * FROM audit_log;"
const proof='SELECT (SELECT count(*) FROM people) AS people, (SELECT count(*) FROM confirmed_roster) AS roster, (SELECT capacity FROM workshops WHERE workshop_id=12) AS capacity, (SELECT entry FROM new_view) AS event;'
const note='Confirmed bookings only\n第二行 Café · 首日', note2='Keep as a draft\n請勿執行',later='待複查\nAutumn workshop'
env('site',async(url,newPage,dims)=>{
 for (const [width,height] of dims){
  const mobile=width<600
  let page,phase
  const file=(ext)=>folder+'/'+width+'-workspace.'+ext
  const key=key=>page.keyboard.press(key)
  const active=()=>page.evaluate(()=>document.activeElement?.id||document.activeElement?.className||document.activeElement?.tagName)
  const sql=()=>page.locator('#editor').evaluate(editor=>editor.value)
  const result=()=>page.innerText('#result')
  const status=()=>page.innerText('#status')
  const checkSize=async(tag)=>{
   const sizes=await page.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,...Array.from(document.querySelectorAll('dialog[open]')).map(el=>el.scrollWidth-el.clientWidth)])
   console.log(tag,'CSS',sizes)
   assert.equal(sizes[0],width);assert.equal(sizes[1],height);assert.equal(sizes[2],width);assert(sizes.slice(3).every(n=>n<=1))
  }
  async function start(p,href){
   page=p
   page.setDefaultTimeout(3500)
   page.on('dialog',d=>{console.log('prompt',d.message());d.accept()})
   await page.goto(href)
   await page.waitForFunction(()=>document.querySelector('#local-state').textContent==='Saved locally')
  }
  async function focusByKey(selector,back=false){
   const visited=[]
   for(let i=0;i<34;i++){
    if(await page.evaluate(s=>document.activeElement.matches(s),selector))return
    const id=await active()
    visited.push(id)
    await key(!back&&id==='editor'?'Escape':back?'Shift+Tab':'Tab')
   }
   throw new Error('Tab to '+selector+' failed via '+visited.join(','))
  }
  async function activate(selector,back=false){
   if(mobile)await page.tap(selector)
   else{await focusByKey(selector,back);await key('Enter')}
  }
  async function write(value,selector='#editor'){
   if(mobile)await page.tap(selector)
   else await focusByKey(selector)
   await key('Control+a')
   await page.keyboard.insertText(value)
   assert.equal(selector==='#editor'?await sql():await page.inputValue(selector),value)
  }
  async function shot(id){
   await page.waitForTimeout(180)
   await page.screenshot({path:folder+'/'+width+'-'+id+'.png'})
  }
  async function save(name,note,edit=false,show=false){
   await activate(edit?'#edit-query':'#save-query',true)
   await page.waitForSelector('#query-form')
   await write(name,'#query-name')
   await write(note,'#query-note')
   if(show){
    await checkSize('Save as dialog')
    if(width===320)await shot('save-as')
   }
   await activate('#submit-query')
   await page.waitForSelector('#query-form',{state:'hidden'})
   assert.equal(await page.textContent('#current-name'),name)
   assert.equal(await page.textContent('#note'),note)
  }
  async function choose(index){
   if(mobile)await activate('#switch-query')
   await activate('#query-list > button:nth-child('+index+')',true)
  }
  async function run(){
   if(mobile)await activate('#execute')
   else {await focusByKey('#editor');await key('Control+Enter')}
  }
  async function pick(selector,path){
   const chooser=page.waitForEvent('filechooser')
   await activate(selector)
   await (await chooser).setFiles(path)
  }
  async function download(selector,ext){
   await activate('#workspace',true)
   if(ext==='json'){
    await checkSize('workspace')
    if(width===390) await shot('workspace')
   }
   const dl=page.waitForEvent('download')
   await activate(selector)
   const downloaded=await dl
   console.log('download',downloaded.suggestedFilename())
   assert(downloaded.suggestedFilename().endsWith('.'+ext))
   await downloaded.saveAs(file(ext))
   return fs.readFileSync(file(ext),'utf8')
  }
  try{
   phase='start local file'
   console.log('START',width,mobile?'touch':'keyboard')
   await start(await newPage([width,height]),url+'index.html')
   await checkSize('new')
   if(mobile)await activate('#workspace')
   await pick('#toolbar label','site/fixtures/workshop.'+(width===390?'sql':'sqlite'))
   await page.waitForSelector('#result table')
   assert.match(await status(),/8 rows/)
   await checkSize('loaded')
   phase='save runnable + unrun, save as'
   await write(roster)
   await save('Workshop roster',note)
   assert.equal(await sql(),roster)
   await write(future)
   await save('Waitlisted',note2,false,true)
   assert.equal(await sql(),future)
   assert.equal(await result(),'')
   console.log('two independent drafts saved, unrun')
   phase='switch, retain edits, rename'
   await choose(1)
   assert.equal(await sql(),roster)
   assert.equal(await page.textContent('#note'),note)
   await write(rosterEdited)
   await choose(2)
   assert.equal(await sql(),future)
   await save('Check later · 尚未執行',later,true)
   assert.equal(await sql(),future)
   await choose(1)
   assert.equal(await sql(),rosterEdited)
   await run()
   assert.match(await status(),/11 rows/)
   await checkSize('11 confirmed')
   if(width===390)await shot('roster')
   phase='remove undo'
   await choose(2)
   await activate('#edit-query',true)
   await activate('#remove')
   assert.equal(await page.locator('.draft').count(),1)
   await activate('#undo')
   assert.equal(await sql(),future)
   assert.equal(await page.textContent('#note'),later)
   console.log('edits, rename, switch, remove and undo OK')
   phase='third draft, commit and schema'
   if(mobile)await activate('#switch-query')
   await activate('#new-query',true)
   await write(update)
   await save('Capacity adjustment','Commit once\nWorkshop 12')
   await run()
   assert.match(await status(),/0 rows/)
   if(!mobile)await key('Control+/')
   else await activate('#show-tables')
   assert.match(await result(),/audit_log/)
   await activate('#result button[data-arg="bookings"]')
   assert.match(await result(),/paid_twd/)
   assert.equal(await sql(),update)
   console.log('committed DML, schema, own query preserved')
   await choose(1)
   await run()
   if(width===1440)await shot('roster')
   if(mobile) {
    await activate('#switch-query')
    if(width===320)await shot('switch')
    await activate('#close-list')
   }
   phase='return through settings + close and reopen'
   await choose(2)
   if(mobile)await activate('#workspace')
   await activate('#toolbar a[href="settings.html"]',true)
   await page.waitForURL('**/settings.html')
   await activate('a[href^="javascript:"]')
   await page.waitForSelector('#db-name.ready')
   assert.equal(await sql(),future)
   const ctx=page.context()
   const next=await ctx.newPage()
   await page.close()
   await start(next,url+'index.html')
   assert.equal(await sql(),future)
   assert.equal(await page.textContent('#note'),later)
   assert.equal(await result(),'')
   console.log('settings return, close and reopen current OK')
   phase='download'
   const moved=JSON.parse(await download('#export-workspace','json'))
   assert.equal(moved.queries.length,3)
   assert.equal(moved.queries.find(q=>q.id===moved.currentId).sql,future)
   assert.equal(moved.queries[0].sql,rosterEdited)
   assert.equal(moved.queries[2].sql,update)
   assert.equal(await download('#download-query','sql'),future)
   console.log('exact UTF-8 SQL and workspace metadata')
   await ctx.close()
   phase='clean browser handoff'
   await start(await newPage([width,height]),url)
   await activate('#workspace')
   await pick('#import-workspace',file('json'))
   await page.waitForFunction(()=>document.querySelector('#count').textContent==='3')
   assert.equal(await sql(),future)
   assert.equal(await page.textContent('#note'),later)
   assert.equal(await result(),'')
   await choose(1)
   assert.equal(await sql(),rosterEdited)
   await write(proof)
   await run()
   console.log('proof',await result())
   assert.match(await result(),/8\s+11\s+9\s+updated/)
   await checkSize('handoff')
   if(width===320)await shot('handoff')
   phase='selection and shortcut'
   if(!mobile){
    await write('SELECT 45 AS selected;\nSELECT 81 AS unselected;')
    await key('Control+Home')
    await key('Shift+End')
    await key('Control+Enter')
    assert.match(await result(),/45/)
    assert.doesNotMatch(await result(),/81/)
    console.log('native selection Ctrl+Enter',await result())
   }
   console.log('PASS',width)
  }catch(error){
   console.log('FAIL',width,phase,String(error),error.stack?.slice(0,600),await active(),await page.innerText('body').catch(()=>''));await shot('failure')
  }finally{await page?.context().close()}
 }
})
