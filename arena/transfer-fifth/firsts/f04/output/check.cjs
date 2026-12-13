const {chromium}=require('playwright')
const fs=require('node:fs')
const http=require('node:http')
const assert=require('node:assert/strict')
const {once}=require('node:events')
const example=JSON.parse(fs.readFileSync('input/cover.json','utf8'))
const seed={
 id:'B-6',name:'Plate, "B" ∆',
 dimensions:[
 {id:'p-1',name:'Ring, "small"',direction:1,nominal:1500,lower:5,upper:20,unit:'µm'},
 {id:'p-2',name:'Ring, "small"',direction:-1,nominal:1.5,lower:-0.035,upper:0.01,unit:'mm'}
 ]}
const server=http.createServer((req,res)=>{
 if(req.url!=='/nested/clearance/'){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type','text/html; charset=utf-8')
 fs.createReadStream('site/index.html').pipe(res)
})
const dest=process.argv[2]||'pass'
fs.mkdirSync('output/'+dest,{recursive:true})
const savePath=name=>'output/'+dest+'/'+name
const errors=[]
const msg=(...args)=>console.log(new Date().toISOString(),...args)
let browser,url
async function run(name,w,h,fn){
 const context=await browser.newContext({viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500,acceptDownloads:true})
 const page=await context.newPage();page.setDefaultTimeout(2200)
 const runtime=[]
 page.on('pageerror',e=>runtime.push(String(e)))
 page.on('console',e=>{if(e.type()==='error')runtime.push(e.text())})
 page.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('blob:'))runtime.push(req.url())})
 const q=s=>page.locator(s),click=async s=>w<500?await q(s).tap():await q(s).click()
 const fill=async(s,v)=>await q(s).fill(String(v))
 const shot=async(label,fullPage=false)=>page.screenshot({path:savePath(name+'-'+label+'.png'),fullPage,animations:'disabled'})
 const gaps=async(a,b,c)=>assert.deepEqual(await q('#numbers strong').allTextContents(),[a,b,c])
 const fits=async()=>{
   const size=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.querySelector('#modal').open?document.querySelector('#modal').scrollWidth-document.querySelector('#modal').clientWidth:0])
   assert.ok(size[0]<=size[1]&&size[2]<=0,'widths '+size)
 }
 const row=(i,f)=>'[data-row="'+i+'"] '+(['nominal','lower','upper','name'].includes(f)?'[data-key="'+f+'"]':f)
 const load=async doc=>{
   await click('#import')
   await q('#file').setInputFiles({name:'assembly.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))})
   await q('#preview').filter({hasText:'dimensions'}).waitFor()
   await click('form [type=submit]')
   await q('dialog').waitFor({state:'hidden'})
 }
 const download=async(type)=>{
  await click('#export')
  const pending=page.waitForEvent('download')
  await click(type==='json'?'#editable':'#sheet')
  const dl=await pending
  const dst=savePath(name+'-'+dl.suggestedFilename())
  await dl.saveAs(dst)
  const text=fs.readFileSync(dst,'utf8');return type==='json'?JSON.parse(text):text
 }
 const version=async label=>{await click('#save');await fill('#versionname',label);await click('#modal [type=submit]')}
 try{
   await page.goto(url)
   await fits()
   await fn({page,q,click,fill,shot,fits,gaps,row,load,download,version,context})
   assert.deepEqual(runtime,[])
   msg('PASS',name)
 }catch(e){
   errors.push(name)
   msg('FAIL',name,e.stack,runtime)
   await shot('FAIL').catch(()=>{})
 }finally{await context.close()}
}
;(async()=>{
 server.listen(0,'127.0.0.1');await once(server,'listening')
 url='http://127.0.0.1:'+server.address().port+'/nested/clearance/'
 browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu','--no-sandbox'],headless:true})
 await run('cover',1366,860,async({page,q,gaps,shot,click,row,fill,download})=>{
  await gaps('0.115','0.200','0.305');assert.equal(await q('#status').textContent(),'Clearance')
  assert.deepEqual(await download('json'),example)
  await click('#sort')
  assert.match(await q('[data-pick="0"]').innerText(),/Housing depth/)
  await shot('ranking')
  await page.keyboard.press('Escape')
  await q(row(1,'.unit')).selectOption('µm')
  assert.deepEqual(await Promise.all(['nominal','lower','upper'].map(k=>q(row(1,k)).inputValue())),['31950','-40','30'])
  await gaps('0.115','0.200','0.305')
  await click('[data-display="µm"]')
  await gaps('115','200','305')
  await click(row(1,'[data-sign="1"]'))
  await gaps('64005','64100','64195')
  await page.keyboard.press('Control+z')
  await gaps('115','200','305')
  await page.keyboard.press('Control+Shift+z')
  await gaps('64005','64100','64195')
  await click('#undo')
  await q(row(0,'nominal')).selectText();await page.keyboard.type('32.62')
  await gaps('235','320','425')
  await page.keyboard.press('Control+z')
  await gaps('115','200','305')
  await page.keyboard.press('Control+z')
  assert.deepEqual(await download('json'),example)
 })
 await run('handoff',1200,780,async({page,q,gaps,click,row,load,download,shot,version,fill,fits})=>{
  await load(seed);await gaps('-0.005','0.000','0.055')
  assert.match(await q('#status').textContent(),/Interference possible/)
  assert.match(await q('#largest').textContent(),/p-2/)
  assert.deepEqual(await download('json'),seed)
  const csv=await download('csv')
  assert.equal(csv,'assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm\r\n'+
  'B-6,"Plate, ""B"" ∆",p-1,"Ring, ""small""",1,1500,5,20,µm,0.015,0,-0.005,0.055\r\n'+
  'B-6,"Plate, ""B"" ∆",p-2,"Ring, ""small""",-1,1.5,-0.035,0.01,mm,0.045,0,-0.005,0.055\r\n')
  await version('Alpha');await fill(row(1,'upper'),'0.001');await gaps('0.004','0.000','0.055')
  await version('Beta')
  await fill(row(0,'lower'),'-10')
  await page.reload()
  await gaps('-0.011','0.000','0.055')
  await click('#compare')
  await q('#from').selectOption('2');await q('#to').selectOption('1')
  await fits();await shot('compare')
  const changed=await q('#changes').textContent()
  assert.ok(changed.includes('p-2')&&!changed.includes('p-1')&&changed.includes('+0.009'),changed)
  await click('#restore')
  assert.deepEqual(await download('json'),seed)
  await click('#open');await click('[data-open="0"]')
  await gaps('0.004','0.000','0.055')
  await click('#undo');await gaps('-0.005','0.000','0.055')
  await click('#redo');await gaps('0.004','0.000','0.055')
 })
 await run('invalid',1280,800,async({q,page,row,load,click,fill,shot,gaps,download,version})=>{
  await click('#import')
  for(const [doc,err] of [
   ['{oops',/Invalid JSON/],
   [{...example,dimensions:[]},/one dimension/],
   [{...example,dimensions:[example.dimensions[1],example.dimensions[1]]},/Duplicate part/],
   ...[
   [{direction:0},/Direction/],[{unit:'meters'},/Use mm/],[{lower:10},/Lower deviation/],[{lower:-100},/Nominal/],
   [{nominal:'5'},/number/],[{nominal:-6},/Nominal/],[{nominal:0.0005},/decimal places/],[{unit:'µm'},/whole µm/]
   ].map(([p,re])=>[{...example,dimensions:[{...example.dimensions[0],...p}]},re])
  ]){
   await fill('#jsontext',typeof doc==='string'?doc:JSON.stringify(doc))
   await click('form [type=submit]')
   assert.match(await q('#formerror').textContent(),err)
  }
  await shot('import');await click('#close')
  assert.deepEqual(await download('json'),example)
  await fill(row(0,'upper'),'-0.1')
  await gaps('—','—','—')
  assert.ok(await q('#export').isDisabled()&&await q('#save').isDisabled())
  await page.reload();await gaps('—','—','—')
  await click('#undo');await gaps('0.115','0.200','0.305')
  await page.evaluate(()=>Storage.prototype.setItem=function(){throw new Error('simulated quota')})
  await version('Fail')
  assert.match(await q('#formerror').textContent(),/failed/)
  await click('#close')
  assert.ok(await q('#problem').isVisible())
  assert.deepEqual(await download('json'),example)
 })
 await run('build',390,844,async({q,page,click,row,fill,shot,gaps,fits,download,version})=>{
  await click('#new');await fill('#docname','Bearing assembly');await fill('#docid','test-32')
  await click('form [type=submit]');await click('#add')
  await fill(row(0,'name'),'Axle');await fill(row(0,'nominal'),'5.25');await fill(row(0,'lower'),'-0.125');await fill(row(0,'upper'),'0.125')
  await gaps('5.125','5.250','5.375');await fits()
  await click(row(0,'.more'));await fill('#partid','shaft');await click('form [type=submit]')
  await click(row(0,'.more'));await click('#duplicate');await click(row(1,'[data-sign="-1"]'))
  await gaps('-0.250','0.000','0.250')
  await q(row(1,'.unit')).selectOption('µm')
  await click(row(1,'.more'));await click('#moveup')
  await click(row(1,'.more'));await click('#remove')
  await gaps('-5.375','-5.250','-5.125')
  await click('#undo');await gaps('-0.250','0.000','0.250')
  const saved=await download('json')
  assert.equal(saved.dimensions[0].nominal,5250);assert.equal(saved.dimensions[1].id,'shaft')
  await version('Fit study')
  await fill(row(0,'nominal'),5300)
  await click('#compare');await fits();await shot('versions')
  await page.keyboard.press('Escape')
  await page.reload();await click('#open');await click('[data-open="0"]')
  assert.deepEqual(await download('json'),saved)
  await shot('restored',true)
 })
 await run('phone',320,667,async({page,q,click,load,fill,fits,row,gaps,download,version,shot})=>{
  await load(seed)
  await click('[data-display="µm"]')
  await gaps('-5','0','55')
  await fits();await shot('imported',true)
  await version('Original')
  await fill(row(1,'upper'),'-0.04')
  await fits();await shot('invalid')
  await click('#undo');await gaps('-5','0','55')
  await fill(row(0,'upper'),'38')
  await click(row(0,'[data-flip="lower"]'))
  await gaps('-15','0','73')
  await click('#compare');await fits();await shot('delta')
  await click('#close')
  await click('#save');await page.setViewportSize({width:320,height:367})
  await fill('#versionname','Revised');await fits();await shot('short')
  await click('form [type=submit]');await page.setViewportSize({width:320,height:667})
  await page.reload()
  await click('#open');await fits();await shot('versions')
  await click('[data-open="1"]');await gaps('-5','0','55')
  assert.deepEqual(await download('json'),seed)
  await click('#sort');await fits();await shot('rank')
  await click('[data-pick="0"]')
  await fits()
 })
 await run('limits',320,650,async({page,q,click,row,load,fill,shot,gaps,fits})=>{
  const doc={id:'test-sample-1',name:'Main shaft and bearing cover, service side / 2026',dimensions:[
   {id:'compared-part-number-p-000012345678901234567890',name:'Ring a',nominal:0,direction:1,lower:0,upper:0,unit:'mm'}]}
  await load(doc)
  await gaps('0.000','0.000','0.000')
  assert.equal(await q('#status').textContent(),'Touching')
  await fits();await shot('zero')
  await fill(row(0,'nominal'),'123.456')
  await fill(row(0,'upper'),'0.012')
  await click(row(0,'[data-sign="-1"]'))
  await gaps('-123.468','-123.456','-123.456')
  await fits();await shot('full',true)
  await click('#compare');await fits();await shot('compare')
  await click('#close')
  await click('#sort');await fits();await shot('rank')
 })
 msg('Failures:',errors.length,errors)
 if(errors.length)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.close()})

