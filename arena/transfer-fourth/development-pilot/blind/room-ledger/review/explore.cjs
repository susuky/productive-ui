const {chromium}=require('playwright'),path=require('node:path'),url=require('node:url');
(async()=>{const browser=await chromium.launch();try{
for(const name of process.argv.slice(2)){
 for(const [width,height] of [[1440,900],[320,480]]){
 let c=await browser.newContext({viewport:{width,height},isMobile:width<500,hasTouch:width<500,offline:true,locale:"zh-TW"}),p=await c.newPage();await p.goto(url.pathToFileURL(path.resolve(name,'index.html')).href);
 console.log(name,width,await p.locator('body').ariaSnapshot());
 await c.close();
}
}}finally{await browser.close()}})();
