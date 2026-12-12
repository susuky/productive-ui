const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--disable-gpu']})
 try{
 const page=await b.newPage()
 page.setDefaultTimeout(7500)
 const r=await page.goto('https://plutado.github.io/vtt-studio/')
 await page.getByText('Open captions',{exact:true}).waitFor()
 await page.context().setOffline(true)
 await page.locator('input[type=file][accept*="vtt"]').setInputFiles('observations/position.vtt')
 await page.waitForTimeout(400)
 console.log(new Date(),r.status(),await page.locator('body').innerText())
 console.log(await page.locator('input,textarea,button').evaluateAll(xs=>xs.filter(x=>x.offsetWidth).map(x=>[x.tagName,x.type,x.value,x.innerText,x.title,x.getAttribute('aria-label')])))
 const dl=async(name)=>{const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export VTT'}).click()]);await d.saveAs('observations/'+name+'.vtt');console.log(d.suggestedFilename(),fs.readFileSync('observations/'+name+'.vtt','utf8'))}
 await dl('plutado-plain')
 await page.locator('input:visible:not([aria-label])').first().fill('0.1')
 await page.getByRole('button',{name:'Apply'}).click()
 await dl('plutado-timed')
 }finally{await b.close()}
})()
