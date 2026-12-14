import run from './browser.mjs';
await run(async(make,url)=>{
const p=await make();
await p.goto(url+'test/suite.html');
try{await p.waitForFunction(()=>/All tests passed|FAILED with/.test(document.querySelector('#console').innerText),null,{timeout:30000})}
finally{console.log(await p.locator('#console').innerText())}
})
