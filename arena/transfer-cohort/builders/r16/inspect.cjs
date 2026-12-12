const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({headless:true});
 const p=await b.newPage({viewport:{width:1400,height:880}});
 p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()==='error') console.error(m.text())});
 await p.goto('file://'+process.cwd()+'/app/index.html');
 await p.waitForTimeout(200);
 console.log(await p.evaluate(()=>[document.title,editor.getCursor(),document.body.innerText.slice(0,450),document.body.scrollWidth]));
 await p.screenshot({path:'desktop.png'});
 await p.setViewportSize({width:320,height:640});await p.waitForTimeout(150);
 await p.screenshot({path:'mobile.png'});
 await p.click('#navigator',{timeout:1500});await p.screenshot({path:'drawer.png'});
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)})
