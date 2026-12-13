const { chromium }=require("playwright")
const fs=require('fs'), d=__dirname+'/', url='https://susuky.github.io/productive-ui/'
const rev=JSON.parse(fs.readFileSync(d+'build.json')).revision
const raw='https://raw.githubusercontent.com/susuky/productive-ui/'+rev+'/docs/cases/products/'
const record={rev,steps:[],images:[],errors:[],request:[],originalEvidence:[]}
;(async()=>{
const b=await chromium.launch({channel:"chrome",headless:true})
try{
 const page=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const loc=page.locator('#reveal-position')
 page.on("response",r=>{if(r.status()>=400)record.errors.push([r.status(),r.url()])})
 await page.goto(url+'cases/?case=atlas&view=hrv-phone-12&mode=compare')
 const snap=async(name)=>{
   await page.evaluate(async()=>{await Promise.all(Array.from(document.images,i=>i.decode()));window.scrollTo(0,0)})
   const snapshot=await loc.evaluate(el=>({url:location.href,value:el.value,aria:el.getAttribute("aria-valuetext"),reveal:el.closest('#product-shots').style.getPropertyValue('--reveal'),line:document.querySelector('.reveal-line').getBoundingClientRect().left}))
   const ax=await loc.ariaSnapshot()
   await page.screenshot({path:d+name+'.png'})
   record.steps.push({name,snapshot,ax})
 }
 await snap('compare-initial')
 await loc.focus();await loc.press('End');await snap('compare-end')
 await page.locator('button[data-mode=before]').tap()
 await page.locator('button[data-mode=compare]').tap()
 await loc.focus()
 await snap('compare-reset')
 await page.reload();await loc.focus()
 await snap('compare-reopen')
 for(const width of [320,1440]){
   await page.setViewportSize({width,height:width<600?568:900})
   for(const path of ['','work/','cases/kanso/','cases/training-atlas/']){
     await page.goto(url+path)
     const entries=await page.evaluate(async raw=>{
        const images=[...document.images].filter(i=>i.currentSrc.startsWith(raw)||i.src.startsWith(raw))
        return Promise.all(images.map(async i=>{i.scrollIntoView();await i.decode();return [i.currentSrc,i.naturalWidth,i.naturalHeight]}))
     },raw)
     record.images.push({width,path,entries})
   }
 }
 const chart=url+'cases/products/atlas/v08/chart-semantics/site/'
 await page.goto(chart)
 record.chart=await page.evaluate(()=>({href:location.href,script:document.querySelector('script[src]')?.src,charts:document.querySelectorAll('svg,canvas').length,label:document.body.innerText.slice(0,90)}))
}finally{
 await b.close()
 fs.writeFileSync(d+'aria-links.json',JSON.stringify(record,null,2)+'\n');console.log(record.steps,record.images.map(e=>[e.width,e.path,e.entries.map(i=>i[0].split('/').pop())]),record.chart,record.errors.slice(0,4))
}
})().catch(e=>{console.log(e.message.slice(0,350));process.exitCode=1})
