const {chromium}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const root=process.env.URL,phase=process.argv[2],out='checks/'+phase
const shapeNames=['parallelogram','triangle','trapezoid']
const results={when:new Date(),root,phase,devices:[]}
const pdfText=file=>execFileSync('pdftotext',['-layout',file,'-'],{encoding:'utf8'})
async function replay(b,width,height){
  const phone=width<600,context=await b.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone})
  const p=await context.newPage(),record={width,height,errors:[]},tag=out+'-'+width
  results.devices.push(record)
  p.setDefaultTimeout(3500)
  p.on('pageerror',e=>record.errors.push(e.message))
  const response=await p.goto(root)
  await p.evaluate(()=>document.fonts.ready)
  const text=s=>p.locator(s).innerText()
  const activate=async s=>phone?p.locator(s).tap():p.locator(s).click()
  const snap=async name=>p.screenshot({path:tag+'-'+name+'.png'})
  const links=()=>p.locator('a:visible').evaluateAll(els=>els.map(e=>[e.innerText,e.getAttribute('href')]))
  const point=async(x,y)=>{
    const pos=await p.locator('#board').evaluate((e,[x,y])=>{
      const q=new DOMPoint(x,y).matrixTransform(e.getScreenCTM())
      return [q.x,q.y]
    },[x,y])
    if(phone)await p.touchscreen.tap(...pos)
    else await p.mouse.click(...pos)
  }
  const arrow=async(dir,n)=>{for(let i=0;i<n;i++)await activate('[aria-label="Move '+dir+'"]')}
  const check=async n=>{await p.fill('#guess',String(n));await activate('#answer button');return text('#reply')}
  record.status=response.status()
  record.start={title:await p.title(),text:await text('body'),links:await links(),overflow:await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),board:await p.locator('#board').boundingBox()}
  await snap('first')
  if(phase==='after')await visitLessons(p,record,activate,snap,tag)
  await p.locator('#board').scrollIntoViewIfNeeded()
  await point(4,2);await point(4,7)
  record.split=await text('#pieces')
  assert.match(record.split,/27\.5/)
  await arrow('right',1)
  record.overlap=await text('#help')
  await arrow('right',6)
  record.end=await text('#result')
  record.feedback=[await check(34),await check(35)]
  assert.match(record.end,/7 × 5 = 35/)
  assert.match(record.feedback[1],/Correct! The same pieces/)
  await snap('solved')
  await activate('#print')
  record.print=await text('#menu')
  await activate('#close')
  await activate('#files')
  record.files=await text('#menu')
  await activate('#close')
  await activate('#reset')
  if(phase==='after')await visitSample(p,record,activate,arrow,tag)
  else {await activate('#files');await activate('#sample')}
  await p.waitForFunction(()=>document.querySelector('#note').value.length>0)
  record.sample=[await text('#result'),await p.inputValue('#note'),await p.textContent('#steps')]
  await activate('#undo')
  await arrow('right',7)
  record.sampleSolved=await text('#result')
  assert.match(record.sampleSolved,/7 × 5 = 35/)
  if(phase==='after')await more(p,record,activate,point,arrow,check,tag)
  assert.deepEqual(record.errors,[])
  await context.close()
}
;(async()=>{
 const b=await chromium.launch({args:['--disable-gpu']})
 try{
  results.version=b.version()
  const p=await b.newPage({javaScriptEnabled:false,viewport:{width:320,height:568}})
  await p.goto(root)
  results.noJS={text:await p.locator('body').innerText(),links:await p.locator('a:visible').evaluateAll(els=>els.map(e=>e.getAttribute('href')))}
  await p.screenshot({path:out+'-nojs.png',fullPage:true})
  await p.close()
  for(const [w,h] of [[1440,900],[320,568],[390,844]])await replay(b,w,h)
  console.log('Replayed',phase,results.devices.map(x=>[x.width,x.end,x.sampleSolved,x.start.links,x.errors]))
 }finally{fs.writeFileSync(out+'-browser.json',JSON.stringify(results,null,2));await b.close()}
})()
async function visitLessons(p,r,activate,snap,tag){
  await activate('#teacher')
  await p.waitForURL('**/#lessons')
  await snap('lessons')
  r.lessonOverflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  assert.equal(r.lessonOverflow,0)
  assert.equal(r.start.overflow,0)
  r.pdf=[]
  for(let i=0;i<6;i++){
    const link=p.locator('.pdf a').nth(i)
    const [dl]=await Promise.all([p.waitForEvent('download'),r.width<600?link.tap():link.click()])
    const filename=dl.suggestedFilename(),file=tag+'-'+filename
    await dl.saveAs(file)
    const t=pdfText(file).replace(/\s+/g,' ').trim()
    const pages=+execFileSync('pdfinfo',[file],{encoding:'utf8'}).match(/Pages:\s+(\d+)/)[1]
    const shape=shapeNames[Math.floor(i/2)]
    assert.equal(pages,1)
    assert.ok(t.toLowerCase().startsWith(shape+' · '+(i%2?'worked solution':'question')))
    if(i%2)assert.ok(t.includes(['7 × 5 = 35','8 × 3 = 24','6 × 4 = 24'][Math.floor(i/2)]+' square units'))
    else assert.ok(t.includes('Area __________ square units')&&!t.includes('Worked solution'))
    r.pdf.push({url:dl.url(),filename,pages,title:t.slice(0,t.indexOf('Area Studio')),passage:t.slice(-325)})
    fs.unlinkSync(file)
  }
  await activate('a[href="#parallelogram"]')
  await p.waitForFunction(()=>document.activeElement.id==='board')
}
async function visitSample(p,r,activate,arrow,tag){
  await activate('#teacher')
  await activate('#walkthrough summary')
  const [dl]=await Promise.all([p.waitForEvent('download'),activate('#walkthrough a')])
  const tmp=tag+'-sample.json'
  await dl.saveAs(tmp)
  r.sampleJSON=JSON.parse(fs.readFileSync(tmp))
  assert.equal(r.sampleJSON.actions[1].dx,-1)
  await activate('#example')
}
async function more(p,r,activate,point,arrow,check,tag){
  r.other=[]
  const resolve=async (name,index)=>{
    await activate('#teacher')
    await activate('a[href="#'+name+'"]')
    await p.waitForFunction(n=>document.querySelector('#task').value===String(n),index)
    await p.locator('#board').scrollIntoViewIfNeeded()
    assert.equal(await p.locator('#task').inputValue(),String(index))
  }
  await resolve('triangle',1)
  await point(2,5);await point(6,5)
  await activate('#turn')
  await arrow('right',4);await arrow('down',3)
  const triangle=await p.innerText('#result')
  r.other.push([p.url(),triangle,await p.textContent('#steps'),await check(24)])
  assert.match(triangle,/8 × 3 = 24/)
  await resolve('trapezoid',2)
  await point(3,4);await point(3,6)
  await activate('#cut')
  await point(9,4);await point(9,6)
  await activate('[data-piece="1"]');await activate('#turn')
  await arrow('up',2);await arrow('right',1)
  await activate('[data-piece="2"]');await activate('#turn')
  await arrow('up',2);await arrow('left',1)
  const trapezoid=await p.innerText('#result')
  r.other.push([p.url(),trapezoid,await p.textContent('#steps'),await check(24)])
  assert.match(trapezoid,/6 × 4 = 24/)
  await p.fill('#note','The average width is six units.')
  await activate('#print');await activate('#student')
  const file=tag+'-student.pdf'
  await p.pdf({path:file,format:'A4',printBackground:true,preferCSSPageSize:true})
  r.student=pdfText(file).replace(/\s+/g,' ').trim()
  assert.match(r.student,/My answer: 24 square units The average width is six units/)
  await activate('#files')
  const [dl]=await Promise.all([p.waitForEvent('download'),activate('#transfer')])
  await dl.saveAs(tag+'-export.json')
  const ctx=await p.context().browser().newContext({viewport:{width:r.width,height:r.height}})
  const q=await ctx.newPage()
  await q.goto(root+'#triangle')
  assert.equal(await q.locator('#task').inputValue(),'1')
  await q.click('#files')
  const [choose]=await Promise.all([q.waitForEvent('filechooser'),q.click('#restore')])
  await choose.setFiles(tag+'-export.json')
  await q.waitForFunction(()=>document.getElementById('task').value==='2')
  r.reopen=[q.url(),await q.innerText('#result'),await q.inputValue('#note'),await q.inputValue('#guess')]
  assert.equal(r.reopen[1],trapezoid)
  await ctx.close()
  await p.evaluate(()=>navigator.serviceWorker.ready)
  r.cache=await p.evaluate(async()=>({controlled:!!navigator.serviceWorker.controller,keys:(await (await caches.open('area-studio-v2')).keys()).map(x=>x.url)}))
  await p.context().setOffline(true)
  await p.reload()
  r.offline=[await p.innerText('#result'),await p.inputValue('#note')]
  assert.equal(r.offline[0],trapezoid)
  await activate('#teacher')
  const [offline]=await Promise.all([p.waitForEvent('download'),activate('a[href="trapezoid-solution.pdf"]')])
  await offline.saveAs(tag+'-offline.pdf')
  r.offline.push(pdfText(tag+'-offline.pdf').includes('6 × 4 = 24'))
  assert.ok(r.offline[2])
}
