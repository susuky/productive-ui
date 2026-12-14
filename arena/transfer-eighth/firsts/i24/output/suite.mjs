import {run} from './host.mjs'
await run(async({open})=>{
 const page=await open(1440,'site/test/suite.html')
 try{await page.waitForFunction(()=>/FAILED|tests passed/.test(document.querySelector('#console').innerText),null,{timeout:30000})}
 finally{console.log(await page.locator('#console').innerText())}
})
