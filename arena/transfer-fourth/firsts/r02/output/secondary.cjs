const run=require('./browser.cjs'),assert=require('node:assert/strict')
run('site',async(browser,url)=>{
 const p=await browser.newPage({hasTouch:true, isMobile:true, viewport:{width:390,height:844}})
 p.setDefaultTimeout(3000)
 const errors=[]
 p.on("pageerror",e=>errors.push(e.message))
 await p.goto(url)
 await p.locator('#new').tap()
 await p.fill('#name','窄螢幕測試')
 await p.fill('#x','220.25')
 await p.fill('#y','350.75')
 await p.fill('#note','多行\n備註')
 for(const [width,height] of [[390,844],[390,420],[320,567],[600,420],[740,420],[834,420],[812,910],[1024,768]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(100)
  const stats=await p.evaluate(()=>{
    const boxes = ['#save','#home','.leaflet-control-layers','.leaflet-control-zoom','.coord','#editor .fields','#map'].map(s=>document.querySelector(s).getBoundingClientRect())
    const [save,home,layers,zoom,coord,fields,map] = boxes
    return {viewport:innerWidth,overflow:document.body.scrollWidth-innerWidth,overlap:zoom.right>layers.left,saveVisible:save.bottom<=innerHeight, usableForm:fields.height}
  })
  console.log(width,height,stats)
  await p.screenshot({path:'output/viewport-'+width+'-'+height+'.png'})
 }
 assert.deepEqual(errors,[])
})
