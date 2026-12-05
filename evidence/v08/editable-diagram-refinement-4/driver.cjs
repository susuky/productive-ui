const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),readline=require('readline');
const dir=path.resolve('evidence/v08/editable-diagram-refinement-4');
const beforeURL='http://127.0.0.1:5840/studies/editable-diagram/refinement-3/output/';
const afterURL='http://127.0.0.1:5840/studies/editable-diagram/refinement-4/output/';
const log=x=>fs.appendFileSync(path.join(dir,'operations.jsonl'),JSON.stringify({at:new Date().toISOString(),...x})+'\n');
let browser,contexts=[],page;
(async()=>{
 browser=await chromium.launch({headless:true});
 async function open(url,width=1440,height=900,touch=false){
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,acceptDownloads:true});contexts.push(context);
  const p=await context.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>log({type:'pageerror',url,error:String(e)}));
  await p.goto(url);await p.locator('header h1').waitFor();return {context,page:p};
 }
 async function capture(p,name){await p.screenshot({path:path.join(dir,name+'.png'),fullPage:true});await p.screenshot({path:path.join(dir,name+'-viewport.png')});fs.writeFileSync(path.join(dir,name+'.txt'),await p.locator('body').innerText());return name;}
 async function doubleText(p,name){
  const result=await p.evaluate(()=>{
   const elements=[...document.querySelectorAll('*')].filter(e=>e.getClientRects().length);
   const before=elements.map((e,index)=>{const s=getComputedStyle(e);return{index,id:e.id,tag:e.tagName,font:parseFloat(s.fontSize),lineHeight:s.lineHeight,rect:e.getBoundingClientRect().toJSON()};});
   elements.forEach((e,i)=>{e.style.setProperty('font-size',before[i].font*2+'px','important');if(/^[0-9.]+px$/.test(before[i].lineHeight))e.style.setProperty('line-height',parseFloat(before[i].lineHeight)*2+'px','important');});
   return{before,applied:elements.map((e,index)=>({index,font:parseFloat(getComputedStyle(e).fontSize),lineHeight:getComputedStyle(e).lineHeight})),viewport:{width:innerWidth,height:innerHeight},revision:document.querySelector('.canvas')?.dataset.layoutRevision||null};
  });
  if(result.revision!==null)await p.waitForFunction(previous=>Number(document.querySelector('.canvas').dataset.layoutRevision)>Number(previous),result.revision);
  result.final=await inspect(p);fs.writeFileSync(path.join(dir,name+'-fonts.json'),JSON.stringify(result,null,2));await capture(p,name);return result;
 }
 async function inspect(p){return p.evaluate(()=>{
  const svg=document.querySelector('.canvas svg');const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
  const texts=[...svg.querySelectorAll('text')].map(e=>({id:e.id,text:e.textContent,font:parseFloat(getComputedStyle(e).fontSize),lineHeight:getComputedStyle(e).lineHeight,rect:rect(e)}));
  const overlaps=[];for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){const a=texts[i].rect,b=texts[j].rect;const w=Math.min(a.right,b.right)-Math.max(a.x,b.x),h=Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y);if(w>1&&h>1)overlaps.push({a:texts[i].id,b:texts[j].id,w,h});}
  return{viewport:{width:innerWidth,height:innerHeight},pageWidth:document.documentElement.scrollWidth,svg:rect(svg),canvas:rect(document.querySelector('.canvas')),texts,overlaps,layoutRevision:document.querySelector('.canvas').dataset.layoutRevision||null};
 });}
 async function grab(p,control,name){const[d]=await Promise.all([p.waitForEvent('download'),control.click()]);const file=path.join(dir,'downloads',name);fs.mkdirSync(path.dirname(file),{recursive:true});await d.saveAs(file);return{file,bytes:fs.statSync(file).size,suggested:d.suggestedFilename()};}
 console.log(JSON.stringify({ready:true,dir}));
 const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
 for await(const line of rl){let req;try{req=JSON.parse(line);log({type:'attempt',id:req.id,code:req.code});const result=await eval('(async()=>{'+req.code+'})()');log({type:'result',id:req.id,result});console.log(JSON.stringify({id:req.id,ok:true,result}));}catch(e){log({type:'failure',id:req?.id,error:String(e),stack:e.stack});console.log(JSON.stringify({id:req?.id,ok:false,error:String(e)}));}}
 for(const c of contexts)await c.close().catch(()=>{});await browser.close();log({type:'closed',contexts:contexts.length});console.log(JSON.stringify({closed:true,contexts:contexts.length}));
})().catch(e=>{log({type:'fatal',error:String(e)});console.error(e);process.exit(1)});
