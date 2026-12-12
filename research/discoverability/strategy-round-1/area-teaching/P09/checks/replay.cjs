const serve=require('./serve.cjs'),assert=require('node:assert/strict')
const shapes=[
 ['parallelogram','7 × 5 = 35',[[4,2,4,7]],[[1,false,7,0]]],
 ['triangle','8 × 3 = 24',[[2,5,6,5]],[[1,true,4,3]]],
 ['trapezoid','6 × 4 = 24',[[3,4,3,6],[9,4,9,6]],[[1,true,1,-2],[2,true,-1,-2]]]
]
serve(async(browser,root)=>{
 console.log(new Date().toISOString(),'Chromium',browser.version())
 const errors=[]
 const p=await browser.newPage({viewport:{width:1366,height:768}})
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])})
 await p.addInitScript(()=>{window.print=()=>{window.sent=true}})
 await p.goto(root)
 const meta=await p.locator('[type="application/ld+json"]').evaluate(el=>JSON.parse(el.textContent))
 assert.equal(meta.url,await p.locator('link[rel=canonical]').getAttribute('href'))
 assert.equal(meta.description,await p.locator('meta[name=description]').getAttribute('content'))
 console.log(meta.url,meta.educationalLevel,meta.educationalAlignment.targetName)
 const board=p.locator('#board')
 const point=async(x,y)=>board.evaluate((el,[x,y])=>{const pt=new DOMPoint(x,y).matrixTransform(el.getScreenCTM());return [pt.x,pt.y]},[x,y])
 const drag=async(x,y,u,v)=>{
   await p.mouse.move(...await point(x,y))
   await p.mouse.down()
   await p.mouse.move(...await point(u,v),{steps:8})
   await p.mouse.up()
 }
 const press=async(key,n)=>{for(let i=0;i<n;i++)await p.keyboard.press('Arrow'+key)}
 const links=await p.locator('#lessons a[href$=".pdf"]').evaluateAll(aa=>aa.map(a=>a.href))
 for(const [idx,[shape,result,cuts,moves]] of shapes.entries()){
   await p.click('.lesson-jump')
   await p.click('#'+shape+' .try-shape')
   await p.waitForURL(root+'?shape='+shape)
   assert.equal(await p.inputValue('#task'),String(idx))
   console.log(shape,'opened',p.url().slice(root.length),'scroll',await p.evaluate(()=>scrollY))
   await p.click('#print')
   for(const [j,selector] of ['#getQuestion','#getSolution'].entries()){
     const link=await p.locator(selector).evaluate(a=>a.href)
     assert.equal(link,links[2*idx+j])
     const res=await p.request.get(link)
     assert.equal(res.status(),200);assert.equal(res.headers()['content-type'],'application/pdf')
     console.log(link.slice(root.length),res.status(),res.headers()['content-type'],(await res.body()).length)
   }
   await p.click('#close')
   for(const cut of cuts){await p.click('#cut');await drag(...cut)}
   console.log('cut',await p.innerText('#pieces'))
   for(const [id,turn,dx,dy] of moves){
     await p.click('[data-piece="'+id+'"]')
     if(turn)await p.click('#turn')
     if(idx===0)await drag(3,5,10,5)
     else{
      await board.focus()
      await press(dy>0?'Down':'Up',Math.abs(dy))
      await press(dx>0?'Right':'Left',Math.abs(dx))
     }
   }
   console.log('moves',await p.locator('#steps').textContent(),'result',await p.innerText('#result'))
   assert((await p.innerText('#result')).includes(result))
   const n=Number(result.split(' = ')[1])
   await p.fill('#guess',String(n-1));await p.click('#answer button')
   assert((await p.innerText('#reply')).includes('Too small'))
   await p.fill('#guess',String(n));await p.click('#answer button')
   assert((await p.innerText('#reply')).includes('Correct!'))
   await p.fill('#note','All parts fit '+shape)
   await p.click('#print');await p.click('#student')
   assert((await p.textContent('#written')).includes(shape))
   await p.reload()
   assert.equal(await p.inputValue('#note'),'All parts fit '+shape)
   await p.click('#reset');assert.equal(await p.locator('[data-piece]').count(),1)
   await p.click('#undo')
   assert((await p.innerText('#result')).includes(result))
   console.log(n-1,'too small,',n,'correct, student print detail, reload, reset + undo OK')
 }
 await p.selectOption('#task','1')
 assert.equal(p.url(),root+'?shape=triangle')
 assert.equal(await p.inputValue('#note'),'All parts fit triangle')
 await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await p.context().setOffline(true)
 await p.goto(root+'?shape=trapezoid')
 assert.equal(await p.inputValue('#task'),'2')
 const cached=await p.evaluate(async links=>Promise.all(links.map(async url=>{const r=await fetch(url);return [r.status,r.headers.get('content-type')]})),links)
 console.log('offline trapezoid, PDF responses',cached)
 assert(cached.length===6&&cached.every(v=>v[0]===200&&v[1]==='application/pdf'))
 const m=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true})
 await m.goto(root)
 await m.tap('.lesson-jump');await m.tap('#parallelogram .try-shape');await m.waitForURL(root+'?shape=parallelogram')
 for(const y of [2,7]){
  const at=await m.locator('#board').evaluate((el,y)=>{const p=new DOMPoint(4,y).matrixTransform(el.getScreenCTM());return [p.x,p.y]},y)
  await m.touchscreen.tap(...at)
 }
 for(let i=0;i<7;i++)await m.tap('[data-dx="1"]')
 console.log('320×568 touch',await m.innerText('#result'))
 assert((await m.innerText('#result')).includes('35 square units'))
 const n=await browser.newPage({javaScriptEnabled:false})
 await n.goto(root)
 assert.equal(await n.locator('a[href$=".pdf"]:visible').count(),6)
 assert.equal(await n.locator('button:visible').count(),0)
 console.log('No JS 6 PDFs and no inactive buttons. Runtime / HTTP errors',errors)
 assert.deepEqual(errors,[])
})
