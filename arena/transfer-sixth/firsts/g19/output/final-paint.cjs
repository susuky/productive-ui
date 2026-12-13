const {run}=require('./server.cjs')
run(async open=>{
 for(const [w,h] of [[1440,900],[390,640],[320,480]]){
  const p=await open(w,h)
  console.log(w,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth,devicePixelRatio,navigator.language,document.body.offsetHeight]))
  await p.screenshot({path:'output/replay/home'+w+'.png'})
  if(w<500)await p.locator('#move-E50-S007').tap()
  else await p.locator('#move-E50-S007').press('Enter')
  await p.screenshot({path:'output/replay/choose'+w+'.png'})
  await p.context().close()
 }
})
