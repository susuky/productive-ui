const fs=require('fs');
require('./serve.cjs')(async(b,u)=>{
 const p=await b.newPage({viewport:{width:1366,height:768}});
 p.on('pageerror',e=>console.log('ERROR',e));
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
 p.setDefaultTimeout(3000);
 await p.goto(u);await p.waitForTimeout(480);
 console.log((await p.locator('body').innerText()).slice(-680));
 await p.screenshot({path:'output/desk-final.png'});
 for(const w of [390,320]){
  const m=await b.newPage({viewport:{width:w,height:w===390?844:568},hasTouch:true,isMobile:true});
  m.on('pageerror',e=>console.log('ERROR',e.message));await m.goto(u);
  await m.waitForTimeout(320);
  await m.screenshot({path:'output/final-m'+w+'.png'});
 }
});
