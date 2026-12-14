import {run,dims} from './harness.mjs';
await run(async open=>{
 const p=await open(dims[0],"test/suite.html");
 try{await p.waitForFunction(()=>/All tests passed|FAILED/.test(document.querySelector('#console').innerText),null,{timeout:35000})}
 finally {console.log(await p.locator('#console').innerText())}
});
