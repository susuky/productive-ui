const { chromium } = require('playwright');
const fs=require('fs'), path=require('path'), readline=require('readline');
const dir=path.resolve('evidence/v08/photo-plain-cold-18');
fs.mkdirSync(dir,{recursive:true});
const log=(x)=>fs.appendFileSync(path.join(dir,'operations.jsonl'),JSON.stringify({at:new Date().toISOString(),...x})+'\n');
log({type:'preflight',attempts:[{action:'exec cwd absolute',result:'rejected path; no execution'},{action:'exec cwd relative resolve playwright',result:'playwright installed'}]});
let browser,context,page;
let ownedPages=[];
(async()=>{
 browser=await chromium.launch({headless:true});
 context=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});
 page=await context.newPage();ownedPages.push(page);
 page.on('console',m=>{if(m.type()==='error')log({type:'console-error',text:m.text()})});
 page.on('pageerror',e=>log({type:'pageerror',text:String(e)}));
 page.on('download',async d=>{const n=d.suggestedFilename();log({type:'download',suggestedFilename:n});});
 console.log(JSON.stringify({ready:true,dir}));
 const snap=async (name)=>{await page.screenshot({path:path.join(dir,name+'.png'),fullPage:true});const text=await page.locator('body').innerText();fs.writeFileSync(path.join(dir,name+'.txt'),text);return {name,url:page.url(),text}};
 const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
 for await(const line of rl){
  let req;
  try{
   req=JSON.parse(line);log({type:'attempt',id:req.id,code:req.code});
   const result=await eval('(async()=>{'+req.code+'})()');
   log({type:'result',id:req.id,result});console.log(JSON.stringify({id:req.id,ok:true,result}));
  }catch(e){log({type:'failure',id:req&&req.id,error:String(e),stack:e.stack});console.log(JSON.stringify({id:req&&req.id,ok:false,error:String(e)}));}
 }
 await context.close();await browser.close();log({type:'closed'});console.log(JSON.stringify({closed:true}));
})().catch(e=>{log({type:'fatal',error:String(e)});console.error(e);process.exit(1)});
