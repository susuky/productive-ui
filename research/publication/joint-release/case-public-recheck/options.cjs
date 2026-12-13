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
 for(const name of ['銀鹽 Silver Room','Training Atlas','Kanso']){
  await product.selectOption({label:name})
  const opts=await view.evaluate(e=>[...e.options].map(o=>[o.label,o.value,o.selected]))
  console.log(name,opts,page.url())
  await page.getByRole('button',{name:'Compare',exact:true}).click()
  const range=page.getByRole('slider')
  await range.press('End')
  const tree=(await page.locator('body').ariaSnapshot()).split('\n').filter(x=>x.match(/slider|full size|raw.github|figure|\b[0-9]+%|Before:|After:/)).join('\n')
  console.log(tree)
  console.log('width & range',await range.evaluate(r=>[innerWidth,document.documentElement.scrollWidth,document.body.scrollWidth,r.value,r.getAttribute('aria-valuetext'),r.getBoundingClientRect()]))
  await range.press('Home')
  await page.getByRole('button',{name:'Before',exact:true}).click()
  await page.getByRole('button',{name:'Compare',exact:true}).click()
  console.log('back',await range.evaluate(r=>[r.value,r.getAttribute('aria-valuetext')]))
  await page.screenshot({path:'discovery-'+name.split(' ').pop()+'.jpg',quality:80})
 }
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
