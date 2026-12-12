const serve=require('./serve.cjs'),assert=require('node:assert/strict')
serve(async(browser,root)=>{
 const p=await browser.newPage()
 await p.goto(root)
 await p.evaluate(()=>document.fonts.ready)
 for(const [width,height] of [[1366,768],[1024,768],[768,1024],[609,875],[450,820],[414,860],[470,850],[377,800],[390,844],[375,666],[320,568]]){
  await p.setViewportSize({width,height})
  await p.evaluate(()=>scrollTo(0,0))
  let metrics=await p.evaluate(()=>{
   const box=s=>document.querySelector(s).getBoundingClientRect()
   return {width:innerWidth,total:document.documentElement.scrollWidth,board:[box('#board').top,box('#board').bottom],header:box('header').height,nav:[box('.lesson-jump').y,box('#print').y],lessons:box('#lessons').height,overflow:[...document.querySelectorAll('.choices *,header button,.lesson-jump')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.outerHTML.slice(0,50))}
  })
  console.log(JSON.stringify(metrics))
  assert.equal(metrics.width,metrics.total)
  assert.equal(metrics.nav[0],metrics.nav[1])
  if([1366,390,320].includes(width)){
   await p.screenshot({path:'checks/grid-'+width+'.jpg',quality:84})
   await p.locator('.lesson-jump').click()
   await p.locator('#lessons').screenshot({path:'checks/lessons-'+width+'.jpg',quality:84})
   await p.click('#print')
   await p.screenshot({path:'checks/print-'+width+'.jpg',quality:84})
   await p.click('#close')
  }
 }
})
