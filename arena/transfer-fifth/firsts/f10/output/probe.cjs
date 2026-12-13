const preview=require('./preview.cjs')
const assert=require('node:assert/strict')
preview(async(browser,url)=>{
 const page=await browser.newPage({viewport:{width:1250,height:740}})
 page.setDefaultTimeout(2500)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(url)
 const press=k=>page.keyboard.press(k)
 const eq=async values=>assert.deepEqual(await page.locator('#values strong').allTextContents(),values)
 const tabTo=async selector=>{
   for(let i=0;i<70;i++){
     if(await page.evaluate(s=>document.activeElement.matches(s),selector))return
     await press('Tab')
   }
   throw Error('tab target missing '+selector)
 }
 await tabTo('#row0 [data-field=lower]')
 await press('Control+a')
 await page.keyboard.type('-0.075')
 await eq(['0.065','0.200','0.305'])
 await press('Control+z')
 await eq(['0.115','0.200','0.305'])
 await press('Control+Shift+z')
 await eq(['0.065','0.200','0.305'])
 await press('Control+s')
 await page.keyboard.type('Keyboard edit')
 await press('Enter')
 assert.match(await page.locator('#state').innerText(),/Keyboard edit/)
 await tabTo('#compare')
 await press('Enter')
 assert.equal(await page.locator('#modalTitle').innerText(),'Compare versions')
 await press('Escape')
 assert.equal(await page.locator('dialog').isVisible(),false)
 console.log('PASS keyboard Tab, typing group, undo / redo, save, compare, escape')
 const count=await page.evaluate(()=>{
   let cases=0
   const deviation=[[-20,-5],[-5,17],[6,25],[0,0]]
   for(let flags=0;flags<8;flags++){
     for(const [lo,hi] of deviation){
       for(const [lo2,hi2] of deviation){
         const raw=[[100,lo,hi],[120,lo2,hi2],[90,0,0]]
         const a={id:'non-symmetric',name:'Fixture',dimensions:raw.map(([n,l,h],i)=>{
           const scale=i%2?1000:1
           return {id:'i'+i,name:'part',nominal:n/scale,lower:l/scale,upper:h/scale,direction:flags&(1<<i)?1:-1,unit:i%2?'mm':'µm'}
         })}
         const g=results(readAssembly(a))
         const options=[]
         for(let endpoints=0;endpoints<8;endpoints++)options.push(raw.reduce((acc,[n,l,h],i)=>acc+(flags&(1<<i)?1:-1)*(n+(endpoints&(1<<i)?l:h)),0))
         const nom=raw.reduce((acc,[n],i)=>acc+(flags&(1<<i)?n:-n),0)
         if(g.min!==Math.min(...options)||g.max!==Math.max(...options)||g.nominal!==nom)throw Error('Endpoint mismatch '+JSON.stringify(a))
         if(g.span!==hi-lo+hi2-lo2)throw Error('Incorrect span')
         cases++
       }
     }
   }
   return cases
 })
 console.log('PASS all endpoints independently enumerated for',count,'mixed-unit cases')
 for(const width of [320,360,375,390,414,568,600,601,720,760,761,768,900,992,1190,1600]){
   await page.setViewportSize({width,height:700})
   await page.waitForTimeout(30)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,'Sample '+width)
 }
 console.log('PASS 16 viewport widths, including breakpoint boundaries')
 await page.close()
 const phone=await browser.newPage({viewport:{width:320,height:600},hasTouch:true,isMobile:true})
 phone.on('pageerror',e=>errors.push(e.message))
 await phone.goto(url)
 const $=s=>phone.locator(s)
 await $('#rankToggle').tap()
 assert(!(await $('#ranks').isVisible()))
 await $('#rankToggle').tap()
 await $('.rank').first().tap()
 assert.equal(await phone.evaluate(()=>document.activeElement.dataset.field),'lower')
 await $('#row3 [data-field=lower]').tap()
 await phone.waitForTimeout(120)
 assert(await $('#floating').isVisible())
 await phone.screenshot({path:'output/phone-edit.png'})
 const before=(await $('#row3').boundingBox()).y
 await $('#row3 [data-field=lower]').fill('45')
 assert.equal(await $('#status').innerText(),'Check values')
 assert.deepEqual(await $('#smallResults strong').allTextContents(),['—','—','—'])
 const after=(await $('#row3').boundingBox()).y
 assert(Math.abs(before-after)<5,'row moved during error '+before+' '+after)
 await $('#row3 [data-field=lower]').fill('-9')
 assert.deepEqual(await $('#smallResults strong').allTextContents(),['0.111','0.200','0.305'])
 console.log('PASS 320px touch ranking navigation, sticky editing, stable row on error')
 const many={id:'long-a',name:'Large stack',dimensions:Array.from({length:28},(_,i)=>({id:'p'+i,name:'Huge component duplicate name · assembly',nominal:62.123,lower:-0.003,upper:i*0.001,direction:1,unit:'mm'}))}
 for(let i=0;i<many.dimensions.length;i++)many.dimensions[i].upper=Number(many.dimensions[i].upper.toFixed(3))
 await $('#picker').setInputFiles({name:'many.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(many))})
 await $('#row27').waitFor()
 assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth),320)
 assert.match(await $('.rank').first().innerText(),/p27/)
 await phone.waitForTimeout(100)
 await phone.screenshot({path:'output/many.png'})
 await $('.rank').first().tap()
 assert.equal(await phone.evaluate(()=>document.activeElement.closest('.row').id),'row27')
 await $('#row27 [data-field=nominal]').fill('10.005')
 await phone.reload()
 assert.equal(await $('#row27 [data-field=nominal]').inputValue(),'10.005')
 console.log('PASS 28 duplicate names, rank links to exact ID, edit and reload')
 await phone.close()
 assert.deepEqual(errors,[])
 console.log('PASS no browser exceptions')
})
