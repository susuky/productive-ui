const {chromium}=require('/home/nvidia/ping/productive-ui/node_modules/playwright')
const fs=require('node:fs')
;(async()=>{
const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
try {
 const page=await browser.newPage({viewport:{width:320,height:844},isMobile:true,hasTouch:true})
 const cd=await page.context().newCDPSession(page)
 await cd.send('Accessibility.enable')
 await page.goto('https://susuky.github.io/productive-ui/cases/?case=silver-room&view=narrow&mode=compare',{waitUntil:'domcontentloaded'})
 const read=async label=>{
  await page.waitForTimeout(220)
  const {nodes}=await cd.send('Accessibility.getFullAXTree')
  const sliders=nodes.filter(n=>n.role?.value==='slider')
  console.log(label,sliders.map(s=>[s.name?.value,s.value?.value,s.properties.find(t=>t.name==='valuetext')?.value?.value]))
  fs.writeFileSync('ax-'+label+'.json',JSON.stringify(sliders,null,2))
 }
 await page.getByRole('slider').press('Home')
 await read('home')
 await page.getByRole('slider').press('End')
 await read('end')
 await page.getByRole('button',{name:'Before',exact:true}).click()
 await page.getByRole('button',{name:'Compare',exact:true}).click()
 await read('compare')
 await page.setContent('<input type="range" aria-label="native" value="50" aria-valuetext="50 percent before, 50 percent after"><input type="range" aria-label="native explicit" value="50" aria-valuenow="50" aria-valuetext="50 percent before, 50 percent after"><div role="slider" tabindex="0" aria-label="custom" aria-valuenow="50" aria-valuetext="50 percent before, 50 percent after">50</div>')
 await read('baseline')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
