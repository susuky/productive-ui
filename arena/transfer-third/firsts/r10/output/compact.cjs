const run = require('./browser.cjs')
run(async(browser,url)=>{
  const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:320,height:568},deviceScaleFactor:1})
  await p.goto(url+'site/index.html')
  await p.tap('#choose');await p.screenshot({path:'output/all-rooms.png'})
  await p.getByRole('button',{name:'選取 3F 交誼廳'}).tap()
  await p.tap('#choose');await p.screenshot({path:'output/all-rooms-end.png'})
  await p.tap('#close')
  await p.tap('#note')
  for(const [width,height] of [[320,480],[360,400],[390,350],[568,320],[844,390]]) {
    await p.setViewportSize({width,height})
    await p.waitForTimeout(80)
    console.log(width,height,await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollHeight,scrollY,...['#note','#save','#next'].map(sel=>Math.round(document.querySelector(sel).getBoundingClientRect().bottom))]))
    await p.screenshot({path:'output/short-'+width+'.png'})
  }
})
