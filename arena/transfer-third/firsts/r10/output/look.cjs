const run = require('./browser.cjs')
run(async (browser,url) => {
 const p=await browser.newPage()
 p.setDefaultTimeout(3500)
 p.on('pageerror',e=>console.error(e.message))
 await p.goto(url+'site/index.html')
 async function measure(width,height,kind){
  await p.setViewportSize({width,height})
  await p.evaluate(()=>document.fonts.ready)
  const rect=await p.evaluate(()=>{
    let boxes={}
    for (const id of ['room','status','note','save','next','details','list','floor','filter']){
     const el=document.getElementById(id), {x,y,width,height}=el.getBoundingClientRect()
     boxes[id]=[x,y,width,height].map(Math.round)
    }
    return {scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],boxes}
  })
  console.log(kind,rect)
  await p.screenshot({path:'output/'+kind+'.png'})
 }
 await measure(1440,900,'desktop')
 await measure(1280,720,'small-desktop')
 await measure(1024,768,'tablet')
 await measure(390,844,'mobile')
 await p.setInputFiles('#file','input/samples/evening-shift.json')
 await p.waitForFunction(()=>document.querySelector('#name').textContent==='交誼廳')
 await measure(320,568,'handoff')
 await measure(360,640,'small')
 await measure(390,844,'imported')
 await p.click('#choose')
 await p.screenshot({path:'output/choose.png'})
})
