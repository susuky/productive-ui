import {run,dims} from './harness.mjs';
await run(async (open,url,browser)=>{
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 await p.context().route("**/*",r=>r.request().url().startsWith(url)?r.continue():r.abort());
 // The upstream suite predates workspaces. Each loadApp test expects a fresh new.db.
 await p.addInitScript(()=>{if(location.pathname.endsWith('index.html') && !location.hash)localStorage.removeItem('sqlime.workspace./sqlime/')});
 p.on("pageerror",e=>console.log("Page error",e.message));
 await p.goto(url+"test/suite.html");
 try{await p.waitForFunction(()=>/All tests passed|FAILED/.test(document.querySelector('#console').innerText),null,{timeout:35000})}
 finally {console.log(await p.locator('#console').innerText())}
});
