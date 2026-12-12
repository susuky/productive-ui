// Serve site/ at 127.0.0.1:44808. Run from the snapshot root with Playwright on NODE_PATH.
const {chromium}=require('playwright')
const fs=require('node:fs'), assert=require('node:assert/strict'), {execFileSync}=require('node:child_process')
const url='http://127.0.0.1:44808/productive-ui/apps/area-studio/'
const names=['Parallelogram','Triangle','Trapezoid'], values=[35,24,24], eq=['7 × 5 = 35','8 × 3 = 24','6 × 4 = 24']
const out={url,at:new Date().toISOString(),cases:[],errors:[]}
const save=()=>fs.writeFileSync('observations/journey.json',JSON.stringify(out,null,2)+'\n')
const run=async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']})
 out.chrome=browser.version()
 try{
 for(const [width,height,js] of [[1440,900,true],[390,844,true],[320,568,false]]){
  const touch=width<480
  const p=await browser.newPage({viewport:{width,height},hasTouch:touch,javaScriptEnabled:js,acceptDownloads:true})
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>out.errors.push(e.message))
  const click=async selector=>touch?p.tap(selector):p.click(selector)
  const point=async(x,y)=>p.locator('#board').evaluate((b,[x,y])=>{
   const pt=new DOMPoint(x,y).matrixTransform(b.getScreenCTM())
   return [pt.x,pt.y]
  },[x,y])
  async function cut(x,y,u,v){
   await click('#cut')
   await p.locator('#board').scrollIntoViewIfNeeded()
   const a=await point(x,y),b=await point(u,v)
   if(touch){await p.touchscreen.tap(...a);await p.touchscreen.tap(...b)}
   else {await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...b,{steps:8});await p.mouse.up()}
  }
  async function shift(direction,n){
   for(let i=0;i<n;i++)await click('[aria-label="Move '+direction+'"]')
  }
  await p.goto(url)
  for(let i=0;i<3;i++){
   const name=names[i],result={width,height,js,name,downloads:[]}
   out.cases.push(result)
   await click('#teachers')
   const article=p.locator('#lessons article').nth(i)
   assert.equal(await article.locator('h3').innerText(),name)
   await article.locator('summary').click()
   assert((await article.locator('details').innerText()).includes(eq[i]))
   for(const kind of ['question','solution']){
    const anchor=article.locator('a[href$="'+kind+'.pdf"]')
    const [dl]=await Promise.all([p.waitForEvent('download'),anchor.click()])
    const file=await dl.path()
    const txt=execFileSync('pdftotext',[file,'-'],{encoding:'utf-8'}),info=execFileSync('pdfinfo',[file],{encoding:'utf-8'})
    assert.match(info,/Pages:\s+1\s/)
    assert.match(info,/A4/)
    assert(txt.includes(name+' · '+(kind==='question'?'Question':'Worked solution')))
    if(kind==='question'){assert(txt.includes('Area __________ square units'));assert(!txt.includes('Worked solution')&&!txt.includes(' = '))}
    else{assert(txt.includes(eq[i]));assert(txt.includes('no overlap or gap'))}
    result.downloads.push({file:dl.suggestedFilename(),title:txt.split('\n')[0],paper:'A4, 1 page',area:txt.split('\n').find(s=>s.includes('square units'))})
   }
   if(!js){save();continue}
   await article.locator('.launch').click()
   await p.waitForURL(url+'?shape='+name.toLowerCase())
   assert.equal(await p.inputValue('#task'),String(i))
   result.entry=p.url()
   if(i===0){
    await cut(4,2,4,7)
    result.areas=await p.locator('#pieces button').allTextContents()
    if(!touch){
     await p.mouse.move(...await point(3,5));await p.mouse.down();await p.mouse.move(...await point(10,5),{steps:8});await p.mouse.up()
    }else await shift('right',7)
   }else if(i===1){
    await cut(2,5,6,5)
    await click('#turn')
    await shift('right',4);await shift('down',3)
   }else{
    await cut(3,4,3,6);await cut(9,4,9,6)
    for(const [id,dir] of [[1,'right'],[2,'left']]){
     await click('[data-piece="'+id+'"]')
     await click('#turn');await shift('up',2);await shift(dir,1)
    }
   }
   result.outcome=await p.textContent('#result')
   result.steps=await p.locator('#steps li').allTextContents()
   assert(result.outcome.includes(eq[i]),result.outcome+' '+await p.textContent('#help'))
   await p.fill('#guess',String(values[i]-1));await click('#answer button');result.wrong=await p.textContent('#reply')
   await p.fill('#guess',String(values[i]));await click('#answer button');result.right=await p.textContent('#reply')
   assert(result.wrong.startsWith('Too small.')&&result.right.startsWith('Correct!'))
   await p.fill('#note',name+' uses every piece once.')
   await p.evaluate(()=>{window.print=()=>window.printed=true})
   await click('#print');await click('#student')
   result.student=await p.textContent('#written')
   assert(result.student.includes(name)&&await p.evaluate(()=>window.printed))
   await p.reload()
   assert.equal(await p.textContent('#result'),result.outcome)
   assert((await p.inputValue('#note')).startsWith(name))
   save()
  }
  if(js){
   await p.selectOption('#task','0')
   assert((await p.inputValue('#note')).startsWith('Parallelogram'))
   assert.equal(p.url(),url+'?shape=parallelogram')
   await p.evaluate(async()=>{await navigator.serviceWorker.ready})
   await p.context().setOffline(true)
   await p.reload()
   assert((await p.textContent('#result')).includes(eq[0]))
   const offline=await p.evaluate(async()=>Promise.all([...document.querySelectorAll('a[href$=".pdf"]')].map(async a=>[a.getAttribute('href'),(await fetch(a.href)).status])))
   out['offline'+width]=offline
   assert(offline.every(([,code])=>code===200))
   await p.context().setOffline(false)
  }
  await p.close()
 }
 assert.deepEqual(out.errors,[])
 }finally{save();await browser.close()}
 console.log('OK',out.cases.length,'journeys')
}
run().catch(e=>{console.error(e);process.exitCode=1})
