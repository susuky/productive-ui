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
let field=alias==='D09'?page.getByTitle(/Edit final volume for Deep blue/i):page.locator('input[aria-label^="Final volume"][aria-label*="Deep blue"]:visible');
if(mobile)await bring(field,false,true);
if(alias==='D09'){
await act(field);await snap('editor');field=page.locator('input[inputmode=decimal]:visible').last();
}
if(mobile){
if(!await field.evaluate(e=>e.matches(':focus')))await act(field,alias==='D09');
notes('replace focused field',{from:await field.inputValue(),to:'125'});await field.fill('125');
}else{await tabs(field);notes('select & type',{from:await field.inputValue(),keys:'Control+a 125'});await page.keyboard.press('Control+a');await page.keyboard.type('125',{delay:75})}
await snap('typing');
if(alias==='D09'&&mobile)await act(page.getByRole('button',{name:'Save changes',exact:true}),true);
else if(mobile){const b=await field.boundingBox();await page.touchscreen.tap(5,b.y+b.height*.5);notes('tap margin to finish',{x:5,y:b.y+b.height*.5})}
else {await page.keyboard.press('Enter');notes('Enter')}
await delay(470);let committed=await snap('committed');
await page.close();page=await ctx.newPage();page.setDefaultTimeout(2700);cdp=mobile?await ctx.newCDPSession(page):null;
await page.goto(pathToFileURL(path.join(base,entry)).href);await delay(350);let reopened=await snap('reopened');
const isNew=info=>(info.text.includes('125.00')||info.controls.some(x=>x.value==='125.00'))&&info.text.includes('80.00')&&info.text.includes('45.00')&&info.text.includes('12.10');
notes('check saved values after close/reopen',{committed:isNew(committed),reopened:isNew(reopened)});
if(!isNew(reopened))throw Error('saved values missing');
await act(page.locator('button[aria-label=Undo]:visible,button[title^=Undo]:visible').first());await delay(320);let undone=await snap('undo');
notes('check undo',{restored:undone.text.includes('19.90')&&undone.text.includes('48.00')&&undone.text.includes('27.00')});
await act(page.getByRole('button',{name:'Add mixture',exact:true}));await delay(340);const add=await snap('add');
const name=page.locator('input:visible:not([inputmode=decimal])').last(),note=page.locator('textarea:visible').last(),
decimals=page.locator('input[inputmode=decimal]:visible'),conc=decimals.nth(-2),vol=decimals.last();
for(const [field,label,value] of [[name,'Name','Blue wash'],...(alias==='D05'?[[note,'Note','Table 5']]:[]),[conc,'Concentration','2.5'],[vol,'Final volume','60'],...(alias==='D05'?[]:[[note,'Note','Table 5']])]){
if(mobile){if(!await field.evaluate(e=>e.matches(':focus')))await act(field,true);await field.fill(value)}
else{await tabs(field);await page.keyboard.type(value)}
notes('new mixture input',{label,value})
}
await snap('new-filled');
await act(page.getByRole('button',{name:'Add mixture',exact:true}).last(),true);
await delay(420);const added=await snap('added');
notes('new mixture result',{table5:added.text.includes('Table 5'),remaining:added.text.includes('7.90')});
console.log(alias,width,height,'saved',isNew(reopened),'undo',undone.text.includes('19.90'),'add',added.text.includes('Table 5'),added.text.includes('7.90'));
}catch(err){console.log('ERROR',alias,width,height,err.message.slice(0,275));notes('stop',{why:err.message.slice(0,275)});if(!page.isClosed())await snap('stop')}
finally{saveJSON(out+'-steps.json',log);await ctx.close()}
}
(async()=>{let browser=await chromium.launch({headless:true});try{for(const [width,height] of viewports)await Promise.all(entries.filter(e=>!process.argv[2]||process.argv[2].includes(e.alias+'-'+height)).map(e=>run(browser,e,width,height)))}finally{await browser.close()}})()

