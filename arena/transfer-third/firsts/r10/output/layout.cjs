const run = require('./browser.cjs')
run(async (browser,url) => {
 const p=await browser.newPage()
 await p.goto(url+'site/index.html')
 const widths = [320,330,360,375,381,390,412,431,768,819,820,851,936,960,980,990,1000,1024,1060,1061,1120,1150,1200,1240,1241,1280,1366,1440,1512,1680]
 for(const width of widths) {
  const height=width<330?480:width<400?568:820
  await p.setViewportSize({width,height})
  const log=[]
  for(const filter of ['all','待檢','待修']){
   await p.selectOption('#filter',filter)
   const data = await p.evaluate(()=>{
    const elems=[...document.querySelectorAll('.number,.filters select, .top button, #status label, .actions button, nav small')]
    const list = elems.filter(el=>el.scrollWidth>el.clientWidth+1 && el.clientWidth).map(el=>el.id||el.textContent)
    const out={w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,cut:list}
    return out
   })
   if(data.w>width || data.cut.length || (width<=819 && data.h>height))log.push([filter,data.w,data.h,data.cut])
  }
  if(log.length)throw Error(width+' '+JSON.stringify(log))
 }
 console.log('PASS', widths.length, 'viewport widths × 3 filters. No page overflow or clipped labels.')
})
