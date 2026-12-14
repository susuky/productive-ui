const assert=require('node:assert/strict')
const fs=require('node:fs')
module.exports=async({newPage,origin})=>{
  const p=await newPage(1440)
  // The upstream smoke tests request a new database for each loadApp(),
  // clearing only the pre-workspace storage keys. Start each case clean.
  await p.addInitScript(()=>{
   if(window!==top && location.pathname.endsWith('/index.html') && !location.hash){
    localStorage.removeItem('sqlime.workspace:'+new URL('.',location.href).pathname)
   }
  })
  await p.goto(origin+'/site/test/suite.html')
  try{await p.waitForFunction(()=>/FAILED|All tests passed/.test(document.querySelector('#console').innerText),null,{timeout:28000})}
  catch(e){console.log('native tests did not reach summary',e.message)}
  console.log('Original suite with fresh local workspace per test (external network blocked):\n'+await p.locator('#console').innerText())
  await p.context().close()
}
