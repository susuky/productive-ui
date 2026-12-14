const {run}=require('./host.cjs');
run(async({page,url})=>{
 const p=await page();
 p.on('console',msg=>{if (msg.type()==='log')console.log(msg.text())});
 await p.goto(url+'/site/test/suite.html');
 try{await p.waitForFunction(()=>/All tests passed|FAILED/.test(document.querySelector('#console').innerText),undefined,{timeout:32000})}
 catch(e){console.log('Original browser suite did not reach summary within 32 seconds.')}
});
