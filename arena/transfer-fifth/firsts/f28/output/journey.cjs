const {exercise}=require('./base.cjs'), fs=require('fs'), assert=require('node:assert/strict')
const sample=JSON.parse(fs.readFileSync('input/cover.json','utf8'))
const {AxeBuilder}=require('@axe-core/playwright')
const special={id:'ms-12',name:'Pump, "South"',dimensions:[
 {id:'B,1',name:'Shim, "Type B"',nominal:1000,lower:-30,upper:30,direction:1,unit:'µm'},
 {id:'B"2',name:'Shim, "Type B"',nominal:1,lower:-.005,upper:.012,direction:-1,unit:'mm'},
 {id:'zero',name:'定位片',nominal:3,lower:0,upper:0,direction:1,unit:'µm'}]}
const folder='output/'
const stage=process.argv[2]||'run1'
const checks=[],errors=[]
function ok(note){checks.push(note);console.log('PASS',note)}
exercise(async(b,url)=>{
 const {auditInterface}=await import('../guide/scripts/audit-interface.mjs')
 let context,p
 async function open(width=1280,height=800,offline=false){
  context=await b.newContext({viewport:{width,height},hasTouch:width<600})
  p=await context.newPage();p.setDefaultTimeout(3200)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:'))errors.push('external '+r.url())})
  if(offline)await p.addInitScript(()=>{window.failWrite=true;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(...args){if(window.failWrite)throw new Error('Full');return set.apply(this,args)}})
  await p.goto(url)
 }
 const click=s=>p.locator(s).click(),type=(s,v)=>p.locator(s).fill(String(v))
 const gap=async(...want)=>assert.deepEqual(await p.locator('#readings b').allTextContents(),want)
 const record=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gapline.projects.v1')))
 const saved=async()=>{const x=await record();return x.items[x.current]}
 const edit=async(s,v)=>{await type(s,v);await p.keyboard.press('Tab')}
 const row=i=>'.row[data-index="'+i+'"] '
 const val=(i,k)=>row(i)+'input[name="'+k+'"]'
 const save=async name=>{await click('#save');await type('dialog [name="name"]',name);await click('dialog [type="submit"]')}
 const snap=async name=>p.screenshot({path:folder+stage+'-'+name+'.png'})
 async function audit(name){
  const report=await p.evaluate(auditInterface)
  const axe=(await new AxeBuilder({page:p}).analyze()).violations.map(v=>[v.id,v.nodes.map(n=>n.target),v.nodes[0].failureSummary])
  fs.writeFileSync(folder+stage+'-'+name+'.json',JSON.stringify({report,axe},null,2))
  console.log('audit',name,report.findings.length,axe.map(a=>a[0]))
 }
 async function load(obj,valid=true){
  await click('#import')
  const file=typeof obj==='string'?obj:{name:'case.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))}
  await p.setInputFiles('#jsonFile',file)
  await p.waitForSelector(valid?'dialog':'dialog .error',{state:valid?'hidden':'visible'})
 }
 async function download(kind){
  await click('#export')
  const [d]=await Promise.all([p.waitForEvent('download'),click('#'+kind)])
  const path=folder+stage+'-'+d.suggestedFilename()
  await d.saveAs(path)
  return path
 }
 try{
  await open()
  await gap('0.115','0.200','0.305')
  assert.deepEqual(await p.locator('.driver b').allTextContents(),['0.075','0.070','0.035','0.010'])
  await click('[data-unit="µm"]');await gap('115','200','305')
  await click('[data-unit="mm"]');await save('Baseline')
  await p.locator(row(1)+'select').selectOption('µm')
  let a=(await saved()).work
  assert.deepEqual(a.dimensions[1],{...sample.dimensions[1],unit:'µm',nominal:31950,lower:-40,upper:30})
  await gap('0.115','0.200','0.305');ok('supplied drawing, exact result, rank, mixed units, full row conversion')
  await edit(val(1,'upper'),250);await gap('-0.105','0.200','0.305')
  assert.equal(await p.locator('#verdict b').textContent(),'Interference possible')
  assert.equal(await p.locator('.driver').first().getAttribute('data-row'),'1')
  await edit(val(1,'lower'),-100);await gap('-0.105','0.200','0.365')
  await save('Trial');await click('#compare');await p.selectOption('#a','1')
  await snap('compare')
  const delta=await p.locator('#delta').innerText()
  assert.match(delta,/-0.220/);assert.match(delta,/\+0.060/);assert.match(delta,/spindle/)
  await click('#restoreA');assert.deepEqual((await saved()).work,sample)
  await click('#undo');await gap('-0.105','0.200','0.365')
  await p.reload();await gap('-0.105','0.200','0.365')
  assert.deepEqual((await saved()).versions[1].assembly,sample)
  await click('#redo');await gap('0.115','0.200','0.305')
  await p.keyboard.press('Control+z');await gap('-0.105','0.200','0.365')
  await save('No-op');await click('#redo');await gap('0.115','0.200','0.305')
  ok('asymmetric subtract edits, crossing zero, contributor reorder, named versions, A/B deltas, restore, keyboard undo, reload, redo preserved by save')
  await edit(val(1,'upper'),'-0.2');assert(await p.isVisible('#problem'))
  await gap('—','—','—');await p.reload()
  assert.equal(await p.inputValue(val(1,'upper')),'-0.2')
  await click('#export');assert(!await p.isVisible('dialog'))
  await edit(val(1,'lower'),'-0.25');await gap('0.345','0.200','0.515')
  await click('#undo');assert.deepEqual((await saved()).work,sample)
  await edit(val(2,'nominal'),'0.1');assert(await p.isVisible('#problem'));await click('#discard')
  await edit(val(2,'nominal'),'1');assert(await p.isVisible('#problem'));await click('#discard')
  ok('invalid range retained on reload, export blocked, repair both deviations and undo, fractional micron and negative length rejected')
  await load({...special,dimensions:[special.dimensions[0],special.dimensions[0]]},false)
  assert.match(await p.innerText('dialog .error'),/Duplicate/);await click('#close')
  await load({...special,dimensions:[{...special.dimensions[0],direction:0}]},false);await click('#close')
  assert.deepEqual((await saved()).work,sample)
  await load(special);await gap('-0.039','0.003','0.038')
  const json=await download('json'),csv=await download('csv')
  assert.deepEqual(JSON.parse(fs.readFileSync(json)),special)
  assert.match(fs.readFileSync(csv,'utf8'),/"Pump, ""South"""/)
  await click('#projects');await click('#item0');assert.deepEqual((await saved()).work,sample)
  await context.close();await open(390,740);await load(json)
  assert.deepEqual((await saved()).work,special)
  await gap('-0.039','0.003','0.038')
  await snap('mixed');await audit('mixed')
  ok('failed imports preserved original, independent JSON reimport with duplicate labels, quoted UTF-8 download, assembly switching')
  await p.locator('.driver[data-row="1"] span:nth-child(2)').tap()
  assert(await p.locator(val(1,'nominal')).evaluate(n=>n===document.activeElement))
  await p.locator(row(1)+'.more').tap();await click('#moveUp')
  assert.equal((await saved()).work.dimensions[0].id,'B"2')
  await click(row(1)+'.more');await click('#removePart')
  assert.equal((await saved()).work.dimensions.length,2)
  await click('#undo');await click('#undo');assert.deepEqual((await saved()).work,special)
  await click(row(1)+'button.plus');await gap('1.968','2.003','2.045')
  await click('#undo');await gap('-0.039','0.003','0.038')
  await click('#projects');await click('#newProject')
  await type('dialog [name=name]','Test');await click('dialog [type=submit]')
  await click('#add');await type('dialog [name=name]','Gauge')
  await click('dialog [type=submit]');await gap('0.000','0.000','0.000')
  assert.equal(await p.innerText('#verdict b'),'Just touching')
  await edit(val(0,'nominal'),'1.125')
  await click(row(0)+'[data-action=minus]');await gap('-1.125','-1.125','-1.125')
  assert.equal(await p.innerText('#verdict b'),'Interference')
  ok('390 touch jump, duplicate labels, reorder, delete, undo, direction flip, blank project, exact zero and negative fixed stack')
  await context.close();await open(320,568)
  await p.locator('.driver[data-row="3"]').tap({position:{x:3,y:11}})
  assert(await p.locator(val(3,'nominal')).evaluate(n=>n===document.activeElement))
  await edit(val(3,'nominal'),'90')
  await gap('0.155','0.240','0.345');await snap('edge')
  await audit('edge')
  assert(await p.isVisible('#quick'))
  await p.locator('#quickUndo').tap();await gap('0.115','0.200','0.305')
  await p.locator('#quickRedo').tap();await gap('0.155','0.240','0.345')
  await p.locator('#returnGap').tap();await p.locator('#formula').tap()
  await snap('formula');await audit('formula')
  await p.keyboard.press('Escape')
  assert(await p.locator('#formula').evaluate(n=>n===document.activeElement))
  await p.evaluate(()=>navigator.serviceWorker.ready)
  await context.setOffline(true);await p.reload()
  await gap('0.155','0.240','0.345')
  ok('320 inner-edge tap, last edit, quick readout and undo/redo, keyboard modal return, offline reload')
  await context.close();await open(1280,720,true)
  await edit(val(0,'nominal'),'32.4');assert(await p.isVisible('#failure'))
  await gap('0.015','0.100','0.205')
  await p.evaluate(()=>window.failWrite=false);await click('#retry');assert(!await p.isVisible('#failure'))
  await p.reload();await gap('0.015','0.100','0.205')
  ok('simulated write failure, preserved edits, successful retry and reload')
  assert.deepEqual(errors,[])
  ok('no uncaught page errors or external requests')
 }catch(e){
  await snap('failure');console.error(e,errors);process.exitCode=1
 }finally{
  fs.writeFileSync(folder+stage+'-checks.json',JSON.stringify({checks,errors}))
 }
})
