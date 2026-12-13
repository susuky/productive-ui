const {chromium}=require('playwright'),path=require('node:path'),url=require('node:url');
(async()=>{const browser=await chromium.launch();try{
const c=await browser.newContext({viewport:{width:320,height:480},isMobile:true,hasTouch:true,offline:true,locale:"zh-TW"}),p=await c.newPage();await p.goto(url.pathToFileURL(path.resolve('P06/index.html')).href);
const choose=p.waitForEvent('filechooser');await p.getByRole('button',{name:'匯入'}).tap();await(await choose).setFiles('input/samples/evening-shift.json');await p.waitForTimeout(250);
await p.getByRole('button',{name:'選房'}).tap();await p.waitForTimeout(200);
console.log(await p.locator('body').ariaSnapshot());await p.screenshot({path:'review/picker.png'});await c.close();
}finally{await browser.close()}})();
