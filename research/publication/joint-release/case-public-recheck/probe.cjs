const {chromium}=require('/home/nvidia/ping/productive-ui/node_modules/playwright')
const fs=require('node:fs')
const url='https://susuky.github.io/productive-ui/cases/'
;(async()=>{
const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--disable-gpu']})
try {
 const page=await browser.newPage({viewport:{width:320,height:844},isMobile:true,hasTouch:true})
 const rr=await page.goto(url,{waitUntil:'domcontentloaded',timeout:35000})
 console.log(rr.status(),page.url(),browser.version());page.setDefaultTimeout(9000)
 const product=page.getByRole('combobox',{name:'Product'})
 const view=page.getByRole('combobox',{name:'Viewport and task'})

 await product.selectOption({label:'銀鹽 Silver Room'})
 await view.selectOption('narrow')
 await page.getByRole('button',{name:'Compare',exact:true}).click()
 const range=page.getByRole('slider')
 await page.getByRole('figure').evaluateAll(async fs=>Promise.all(fs.map(f=>f.querySelector('img').decode())))
 for(const label of ['Home','End','Before','Compare','After','Compare']){
  if(['End','Home'].includes(label))await range.press(label)
  else await page.getByRole('button',{name:label,exact:true}).click()
  await page.waitForTimeout(150)
  console.log(label,page.url(),await page.getByRole('figure').evaluateAll(fs=>fs.map(f=>[f.innerText,f.querySelector('img').naturalWidth,f.querySelector('img').naturalHeight,f.querySelector('a').target])))
  if(await range.count())console.log(await range.evaluate(r=>{
   const b=r.getBoundingClientRect()
   const handles=[...document.querySelectorAll('main *')].filter(el=>{
     const t=el.getBoundingClientRect()
     return (t.height>=b.height*.98&&t.width>0&&t.width<18)||(t.width>=25&&t.width<65&&Math.abs((t.top+t.bottom-b.top-b.bottom)/2)<3)
   })
   return {
    range:[b.x,b.y,b.width,b.height,r.value,r.getAttribute('aria-valuetext'),getComputedStyle(r).outline],
    handles:handles.map(el=>{const t=el.getBoundingClientRect();return [el.tagName,t.x,t.y,t.width,t.height]}),
    clipped:[...document.querySelectorAll('main *')].filter(el=>getComputedStyle(el).clipPath!=='none').map(el=>[el.tagName,getComputedStyle(el).clipPath]),
    text:document.body.innerText.split('\n').filter(l=>l.includes('percent'))
   }
  }))
  await page.screenshot({path:'probe-narrow-'+label+'.jpg',quality:80})
 }
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
