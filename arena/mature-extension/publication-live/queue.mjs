import {chromium} from 'playwright';import fs from 'node:fs'
const [tag,base]=process.argv.slice(2),dir=process.env.A+'/'+tag;fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({args:['--disable-gpu']})
let records=[]
for (let width of [1440,390,320]){
 const p=await b.newPage({viewport:{width,height:width===1440?900:width===390?640:480},hasTouch:width<500,isMobile:width<500})
 let errors=[];p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])})
 await p.goto(base);await p.locator('#blind-tab').click()
 for(let v of ['desktop','mobile']){
 await p.locator('#blind-viewport').selectOption(v)
 await p.locator('#pair').scrollIntoViewIfNeeded()
 await p.waitForFunction(()=>[...document.querySelectorAll('#pair img')].length===2&&[...document.querySelectorAll('#pair img')].every(i=>i.complete))
 await p.waitForTimeout(350)
 const info=await p.evaluate(()=>({task:document.querySelector('#blind-task').value,status:document.querySelector('#blind-status').innerText,imgs:[...document.querySelectorAll('#pair img')].map(i=>[i.src,i.naturalWidth,i.naturalHeight]),entries:window.ARENA_ENTRIES?.flatMap(i=>i.views.map(v=>v.image)),scripts:[...document.scripts].map(s=>s.src).filter(Boolean)}))
 console.log(width,v,info.task,info.status,info.imgs,info.entries?.length)
 records.push({width,v,...info,errors});await p.screenshot({path:dir+'/'+width+'-'+v+'.png'})
 }
 await p.close()
}
fs.writeFileSync(dir+'/queue.json',JSON.stringify(records,null,2));await b.close()
