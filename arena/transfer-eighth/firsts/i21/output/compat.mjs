import run from './browser.mjs';
await run(async(make,url)=>{
const p=await make();
await p.addInitScript(()=>{
 if(window!==top && location.protocol==="http:" && !location.hash)localStorage.removeItem("sqlime.workspace."+new URL(".",location.href).pathname);
});
await p.goto(url+'test/suite.html');
await p.waitForTimeout(1200);
console.log("header innerText",JSON.stringify(await p.frameLocator('#app').locator('h1').innerText()));
try{await p.waitForFunction(()=>/All tests passed|FAILED with/.test(document.querySelector('#console').innerText),null,{timeout:32000})}
finally{console.log(await p.locator('#console').innerText())}
})
