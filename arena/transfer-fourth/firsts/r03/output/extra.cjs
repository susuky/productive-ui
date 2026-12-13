
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--disable-gpu','--use-mock-keychain','--password-store=basic']});
 try{
 const p=await browser.newPage();
 p.setDefaultTimeout(2000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{Storage.prototype.setItem=()=>{throw Error('Insufficient local storage')}});
 await p.goto('file://'+process.cwd()+'/site/index.html');
 assert((await p.innerText('#saved')).includes('請下載'));
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
 const filename=await dl.path();
 await p.click('#quickNew');await p.click('#ok');
 assert.equal(await p.locator('#standards .response').count(),0);
 const [file]=await Promise.all([p.waitForEvent('filechooser'),p.click('#quickOpen')]);
 await file.setFiles(filename);
 await p.waitForSelector('#standards .response');
 assert.equal(await p.locator('#standards .response').count(),6);
 console.log('PASS storage failure warning and download, new/open header actions');
 await p.click('#expand');await p.keyboard.press('Escape');assert.equal(await p.locator('body.zoom').count(),0);
 await p.click('#menuButton');await p.click('#rename');await p.fill('#analysisName','這是一個較長的檢測名稱為了測試長度');await p.click('#ok');
 const c=p.locator('#standards [data-row="3"] .response');
 await c.fill('0.90012345678');await c.press('Enter');await p.keyboard.press('Control+z');
 assert.equal(await c.inputValue(),'0.70');
 await p.click('#standards [data-row="3"] button');await p.click('#delete');await p.click('#ok');
 assert.equal(await p.locator('#standards .response').count(),5);
 await p.click('#undo');assert.equal(await p.locator('#standards .response').count(),6);
 await p.setViewportSize({width:320,height:720});await p.waitForTimeout(200);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.screenshot({path:'output/narrow.png',fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('PASS expand and close, rename, keyboard undo, delete and undo, 320 px long name');
 const q=await browser.newPage();await q.goto('file://'+process.cwd()+'/site/index.html');
 for(const [width,height] of [[1440,900],[390,844]]){await q.setViewportSize({width,height});await q.waitForTimeout(150);await q.screenshot({path:'output/'+width+'.png',fullPage:true})}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
