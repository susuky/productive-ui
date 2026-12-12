const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require('playwright');
const dir=__dirname,base=path.resolve(dir,'../../..');
const {viewports,groups}=JSON.parse(fs.readFileSync(path.join(base,'comparison.json')));
const entries=groups.find(g=>g.group===2).entries;
const attrs=async page=>page.locator('button:visible,input:visible,textarea:visible,select:visible,summary:visible,a:visible,[role=button]:visible,[contenteditable=true]:visible').evaluateAll(list=>list.map(e=>{const {x,y,width,height}=e.getBoundingClientRect();return {text:e.innerText.trim(),...Object.fromEntries(['aria-label','title','placeholder','type','disabled','inputmode','role'].filter(k=>e.hasAttribute(k)).map(k=>[k,e.getAttribute(k)])),...(e.value!=null?{value:e.value}:{}),box:[x,y,width,height].map(Math.round)}}));
const visible=async page=>({text:await page.locator('body').innerText(),controls:await attrs(page)});
const saveJSON=(f,data)=>fs.writeFileSync(f,JSON.stringify(data,null,2)+'\n');
async function openPage(browser,alias,entry,width,height){
  const mobile=width!==1440, out=path.join(dir,alias,width+'x'+height);
  fs.mkdirSync(path.dirname(out),{recursive:true});
  const ctx=await browser.newContext({viewport:{width,height},locale:'en-US',hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,offline:true});
  const page=await ctx.newPage();page.setDefaultTimeout(2600);
  await page.goto(pathToFileURL(path.join(base,entry)).href);await page.waitForTimeout(300);
  const snap=async name=>{await page.waitForTimeout(210);await page.screenshot({path:out+'-'+name+'.png'});let info=await visible(page);saveJSON(out+'-'+name+'.json',info);return info};
  return {mobile,ctx,page,out,snap}
}
(async()=>{const browser=await chromium.launch({headless:true});try{for(const [width,height] of viewports){
await Promise.all(entries.map(async ({alias,entry})=>{const {page,ctx,snap}=await openPage(browser,alias,entry,width,height);
const info=await snap('initial');if(width===1440||height===480)console.log(alias,width,'\n'+info.text,info.controls.map(e=>(e['aria-label']||e.title||e.text||e.type||'')+'='+e.value+' @'+e.box.slice(0,2)).join(' | '));
await ctx.close()}))}}finally{await browser.close()}})();

