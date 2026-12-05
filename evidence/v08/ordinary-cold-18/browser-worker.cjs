const fs=require('node:fs'),path=require('node:path'),readline=require('node:readline');
const {chromium}=require('playwright');
const dir=path.resolve('evidence/v08/ordinary-cold-18');
fs.mkdirSync(dir,{recursive:true});
fs.mkdirSync(path.resolve('docs/reviews/v08/ordinary-cold-18'),{recursive:true});
const log=(name,obj)=>fs.appendFileSync(path.join(dir,name),JSON.stringify({...obj,at:new Date().toISOString()})+'\n');
(async()=>{
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const contexts={},pages={};
async function pageFor(key,url){
 const c=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});
 const p=await c.newPage();contexts[key]=c;pages[key]=p;
 p.on('pageerror',e=>log('errors.jsonl',{candidate:key,type:'pageerror',error:String(e)}));
 p.on('console',m=>{if(m.type()==='error')log('errors.jsonl',{candidate:key,type:'console',text:m.text()});});
 p.on('download',d=>log('downloads.jsonl',{candidate:key,name:d.suggestedFilename(),url:d.url()}));
 await p.goto(url,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
 return p;
}
async function shot(p,name,fullPage=false){
 await p.screenshot({path:path.join(dir,name+'.png'),fullPage});
 const result=await p.evaluate(()=>({url:location.href,viewport:{w:innerWidth,h:innerHeight},scroll:{x:scrollX,y:scrollY},page:{w:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight},text:document.body.innerText,controls:[...document.querySelectorAll('button,a,input,textarea,select,[role="button"]')].map(e=>({tag:e.tagName,text:e.innerText,name:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),type:e.getAttribute('type'),value:e.value,box:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}}))}));
 fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(result,null,2));return result;
}
async function doubleFonts(p,name){
 await p.evaluate(()=>document.fonts.ready);
 const sizes=await p.evaluate(()=>{const els=[...document.querySelectorAll('body,body *')];window.__ordinaryFontSnapshot=els.map(e=>({e,size:parseFloat(getComputedStyle(e).fontSize),inline:e.style.fontSize,priority:e.style.getPropertyPriority('font-size')}));return window.__ordinaryFontSnapshot.map((x,i)=>({i,tag:x.e.tagName,text:x.e.textContent?.slice(0,100),size:x.size}));});
 fs.writeFileSync(path.join(dir,name+'-font-snapshot.json'),JSON.stringify(sizes,null,2));
 await p.evaluate(()=>{for(const {e,size} of window.__ordinaryFontSnapshot)e.style.setProperty('font-size',(size*2)+'px','important');});
 return {count:sizes.length};
}
async function restoreFonts(p){await p.evaluate(()=>{for(const x of window.__ordinaryFontSnapshot||[]){if(x.inline)x.e.style.setProperty('font-size',x.inline,x.priority);else x.e.style.removeProperty('font-size');}delete window.__ordinaryFontSnapshot;});}
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
console.log(JSON.stringify({ready:true,dir,pid:process.pid}));
for await(const line of rl){
 if(!line.trim())continue;let req;try{req=JSON.parse(line);log('actions.jsonl',{id:req.id,code:req.code,status:'start'});const f=new Function('browser','contexts','pages','pageFor','shot','doubleFonts','restoreFonts','fs','path','dir','log','return (async()=>{'+req.code+'})()');const result=await f(browser,contexts,pages,pageFor,shot,doubleFonts,restoreFonts,fs,path,dir,log);log('actions.jsonl',{id:req.id,status:'done',result});console.log(JSON.stringify({id:req.id,ok:true,result}));}catch(e){log('errors.jsonl',{id:req?.id,type:'worker',error:e.stack});console.log(JSON.stringify({id:req?.id,ok:false,error:e.stack}));}
}
await browser.close();
})();