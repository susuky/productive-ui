const host=require('./host.cjs');
host(async({url,open})=>{
const p=await open(); await p.goto(url+'test/suite.html');
p.on("console",m=>{if(m.type()==='error')console.error(m.text())});
await p.waitForTimeout(28000);
console.log(await p.locator('#console').innerText());
});
