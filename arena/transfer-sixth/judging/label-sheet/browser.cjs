const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const chrome='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const sizes=[[1440,900],[390,640],[320,480]];
async function launch(){return chromium.launch({headless:true,executablePath:chrome});}
async function product(browser,folder,size,errors=[],existing=null,entry="http://product.test/"){
 const context=existing||await browser.newContext({viewport:{width:size[0],height:size[1]},isMobile:size[0]<600,hasTouch:size[0]<600,deviceScaleFactor:1,locale:'en-US',acceptDownloads:true,serviceWorkers:'block'});
 context.setDefaultTimeout(10000);
 const root=path.resolve(folder);
 await context.unroute('**/*');
 await context.route('**/*',async route=>{
  const u=new URL(route.request().url()),rel=decodeURIComponent(u.pathname),f=path.resolve(root,'.'+rel);
  let file=f;if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  if(u.origin==='http://product.test'&&file.startsWith(root+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile())return route.fulfill({path:file});
  return route.abort();
 });
 const page=context.pages()[0]||await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto(entry);await page.evaluate(()=>document.fonts.ready);
 const act=async sel=>{const target=typeof sel==='string'?page.locator(sel):sel;return size[0]<600?target.tap():target.click();};
 const open=async(sel,file)=>{const p=page.waitForEvent('filechooser');await act(sel);await(await p).setFiles(path.resolve(file));};
 const download=async(sel,file)=>{const p=page.waitForEvent('download');await act(sel);const d=await p;await d.saveAs(file);return d.suggestedFilename();};
 const viewport=()=>page.evaluate(()=>({innerWidth,innerHeight,devicePixelRatio,visualViewport:{width:visualViewport.width,height:visualViewport.height,scale:visualViewport.scale}}));
 return {context,page,act,open,download,size,viewport};
}
module.exports={launch,product,sizes};
