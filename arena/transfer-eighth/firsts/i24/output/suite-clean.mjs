import {run} from './host.mjs'
await run(async({open,origin})=>{
 const page=await open(1440,'site/')
 await page.addInitScript(()=>{
   if(window.parent!==window && location.protocol==='http:') localStorage.removeItem("sqlime.workspace:"+new URL("./",location.href).pathname)
 })
 await page.goto(origin+'/site/test/suite.html')
 try{
 await page.waitForTimeout(650)
 console.log('Header as tested in upstream zero-width iframe',JSON.stringify(await page.frames()[1].locator('h1').innerText()))
 await page.waitForFunction(()=>/FAILED|tests passed/.test(document.querySelector('#console').innerText),null,{timeout:30000})}
 finally{console.log(await page.locator('#console').innerText())}
})
