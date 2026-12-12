const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch(), p=await browser.newPage({viewport:{width:1366,height:720}});
p.setDefaultTimeout(1800);p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()==='error') console.log(m.text())});
await p.goto('file://'+process.cwd()+'/app/index.html');
await p.setInputFiles('#fileInput','checks/input.md');await p.waitForTimeout(200);
console.log(await p.evaluate(()=>[document.title,chapters,typeof editor.clipPos,editor.getValue().slice(0,80)]))
await p.screenshot({path:'checks/top.png'});
await p.locator('.jump').nth(6).click();await p.waitForTimeout(160)
console.log(await p.evaluate(()=>[active,editor.getCursor(),editor.cursorCoords(),editor.getScrollInfo().top,out.scrollTop]));
await p.screenshot({path:'checks/jumped.png'});
await p.click('#mark');await p.fill('#name','Take turns');await p.click('#apply');await p.screenshot({path:'checks/marked.png'});
await p.click('#readbutton'); await p.setViewportSize({width:320,height:500});await p.screenshot({path:'checks/read.png'});await p.click('#browse');await p.screenshot({path:'checks/phone.png'});await p.click('#chapters');await p.screenshot({path:'checks/mobile.png'});
await browser.close()})().catch(e=>{console.error(e);process.exit(1)})
