const {run,fs,assert,get,save}=require('./kit.cjs')
const tag=process.argv[2],sample=JSON.parse(fs.readFileSync('input/session.json','utf8'))
const supplied='field-notes:v1'
run(async newPage=>{
 for(const width of [1440,320,390]){
  let p=await newPage(width)
  const mobile=width!==1440
  const readTime=()=>p.evaluate(()=>[document.querySelector('audio').currentTime,document.querySelector('audio').paused])
  async function activate(sel) {
    if(mobile) return p.tap(sel)
    for(let i=0;i<70;i++){
     if(await p.evaluate(s=>document.activeElement.matches(s),sel)){
       await p.keyboard.press('Enter');return
     }
     await p.keyboard.press('Tab')
    }
    throw Error('could not reach '+sel+' by Tab')
  }
  const set=async (sel,t)=>{
   if(mobile){await p.tap(sel);await p.fill(sel,t)}
   else{
     for(let i=0;i<70;i++){
      if(await p.evaluate(s=>document.activeElement.matches(s),sel))break
      await p.keyboard.press('Tab')
     }
     assert(await p.evaluate(s=>document.activeElement.matches(s),sel))
     await p.keyboard.press('Control+a')
     if(t)await p.keyboard.insertText(t);else await p.keyboard.press('Backspace')
   }
  }
  const old=JSON.parse(fs.readFileSync('output/starter-saved-'+width+'.json','utf8'))
  await p.evaluate(data=>{localStorage.clear();localStorage.setItem('field-notes:v1',JSON.stringify(data))},old)
  await p.reload();await p.waitForSelector('article.current')
  assert.deepEqual(await get(p),old)
  await activate('#undo'); assert.deepEqual(await get(p),sample)
  console.log(width,'preserved v1 session and undo')
  await activate('article[data-id=R03] .seek')
  assert.deepEqual(await readTime(),[9.2,true])
  await activate('#preview')
  await p.waitForFunction(()=>!document.querySelector('audio').paused)
  const initial=await readTime()
  assert(initial[0]>=9.2&&initial[0]<9.6)
  await p.waitForFunction(()=>document.querySelector('audio').paused)
  assert.deepEqual(await readTime(),[10.5,true])
  await activate('#play')
  await p.waitForFunction(()=>document.querySelector('audio').currentTime>10.65)
  await activate('#play')
  assert.equal((await readTime())[1],true)
  console.log(width,'seek, bounded preview',initial,'to 10.500, full playback continued to',await readTime())
  await activate('article[data-id=R03] .edit')
  await set('#start','11000')
  await activate('button[type=submit]')
  assert.deepEqual(await get(p),sample)
  assert((await p.textContent('#error')).length>0)
  await set('#start','9111')
  await set('#note','East, "again"\nZoë')
  await set('#find','north')
  assert.equal(await p.locator('article').count(),1)
  assert.equal(await p.textContent('.marker[aria-pressed=true]'),'R03')
  await activate('.marker[data-id=R02]')
  await activate('.marker[data-id=R03]')
  if(mobile)await activate('#expand')
  assert.equal(await p.inputValue('#start'),'9111')
  assert.equal(await p.inputValue('#note'),'East, "again"\nZoë')
  await p.reload();await p.waitForSelector('article')
  assert.equal(await p.inputValue('#find'),'north')
  assert.equal(await p.inputValue('#start'),'9111')
  assert.equal(await p.inputValue('#note'),'East, "again"\nZoë')
  await activate('button[type=submit]')
  let changed=await get(p)
  assert.equal(changed.regions[2].startMs,9111)
  assert.equal(changed.history.length,1)
  assert.deepEqual(changed.history[0].before,sample.regions[2])
  assert.deepEqual(changed.regions[2].tags,['east'])
  console.log(width,'invalid rejected, selection + draft across search, switch and reload, exact ms save')
  const file=tag+'-saved-'+width+'.json'
  const downloaded=JSON.parse(await save(p,()=>activate('#save'),file))
  assert.deepEqual(downloaded,changed)
  const csv=await save(p,()=>activate('#csv'),tag+'-saved-'+width+'.csv')
  assert(csv.includes('R03,Bell,9111,10500,"East, ""again""\nZoë"'))
  assert(csv.includes('R04,Footsteps,13500,15800,"Keep both steps,\nthen the pause."'))
  assert(csv.includes('R05,Wind,17100,18750,"Checked by Zoë, ""quiet"" section."'))
  await p.context().close()
  p=await newPage(width)
  const chooser=p.waitForEvent('filechooser')
  await activate('#open')
  await (await chooser).setFiles('output/'+file)
  await p.waitForFunction(()=>document.getElementById('status').textContent.startsWith('Opened'))
  assert.deepEqual(await get(p),downloaded)
  await activate('#undo')
  assert.deepEqual(await get(p),sample)
  await activate('#add')
  await set('#label','Sixth')
  await set('#start','19999')
  await set('#end','20000')
  await activate('button[type=submit]')
  assert.equal((await get(p)).regions.at(-1).startMs,19999)
  await activate('article[data-id=R06] .trash')
  assert.equal((await get(p)).regions.length,5)
  await activate('#undo')
  assert.equal((await get(p)).regions.length,6)
  await activate('#undo')
  assert.deepEqual(await get(p),sample)
  console.log(width,'full JSON + CSV under filter, clean browser opened actual JSON, undo + add + delete + two undos passed')
  await p.context().close()
 }
})
