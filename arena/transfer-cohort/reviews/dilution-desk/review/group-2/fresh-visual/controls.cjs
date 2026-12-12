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
async function run(browser,{alias,entry},width,height){
const {page:original,ctx,mobile,snap:oldSnap,out}=await openPage(browser,alias,entry,width,height);
let page=original,cdp=mobile?await ctx.newCDPSession(page):null;
const log=[],notes=(what,extra)=>log.push({what,...extra}),delay=ms=>page.waitForTimeout(ms);
const snap=async name=>{await delay(250);await page.screenshot({path:out+'-'+name+'.png'});let info=await visible(page);saveJSON(out+'-'+name+'.json',info);notes(name,{png:path.basename(out)+'-'+name+'.png'});return info};
async function swipe(delta,dialog=false){
const steps=8,dist=Math.max(-height*.55,Math.min(delta,height*.55)),x=dialog?width*.46:width*.43,y=dist>0?height*.799:height*.22;
notes('touch swipe',{x:Math.round(x),y:Math.round(y),delta:Math.round(dist),dialog});
for(let i=0;i<=steps;i++){
let point={x,y:y-dist*i/steps};await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[point]});await delay(20)}
await delay(130);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await delay(190)
}
async function bring(target,dialog=false,center=false){
for(let i=0;i<5;i++){const b=await target.boundingBox();if(!b)throw Error('not visible');if(b.y>=(dialog?15:0)&&b.y+b.height<=height-(center?84:(dialog?16:6)))return;
const delta=b.y+b.height/2-height*.52;
await swipe(delta+Math.sign(delta)*16,dialog)}
}
async function tabs(target){
let n=0;while(!await target.evaluate(e=>e.matches(':focus'))){if(++n>42)throw Error('Tab order unreachable');await page.keyboard.press('Tab')}
notes('keyboard navigation',{tabs:n,label:await target.evaluate(e=>e.getAttribute('aria-label')||e.title||e.innerText||e.value)})
}
async function act(target,dialog=false){if(mobile){await bring(target,dialog);notes('tap',{label:await target.evaluate(e=>e.getAttribute('aria-label')||e.title||e.innerText||e.value),box:await target.boundingBox()});await target.tap()}else{await tabs(target);notes('Enter');await page.keyboard.press('Enter')}await delay(170)}
try{
const btn=page.getByRole('button',{name:/^(Export|Import or export files)/i}).first();
await act(btn);
await snap('file-menu');
await page.close();page=await ctx.newPage();page.setDefaultTimeout(2700);cdp=mobile?await ctx.newCDPSession(page):null;
await page.goto(pathToFileURL(path.join(base,entry)).href);await delay(350);
const remove=page.locator('button[aria-label^="Remove"][aria-label*="Blue wash"]:visible').nth(1);
if(mobile)await bring(remove,false,true);await act(remove);
await delay(260);const r=await snap('remove-third');
console.log(alias,width,r.text.slice(-200).replace(/\n/g,' '),r.controls.slice(-3).map(e=>e.text||e['aria-label']||e.title));
}catch(e){notes('stop',{why:e.message.slice(0,170)});console.log(alias,width,e.message.slice(0,170))}
finally{saveJSON(out+'-extras.json',log);await ctx.close()}
}
(async()=>{let browser=await chromium.launch({headless:true});try{for(const [width,height] of [[390,640],[1440,900]])await Promise.all(entries.map(e=>run(browser,e,width,height)))}finally{await browser.close()}})()

