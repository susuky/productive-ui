const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const readline=require('node:readline');
const root=process.cwd();
const own=path.join(root,'.artifacts/atlas-cold-73');
const out=path.join(root,'evidence/v08/atlas-cold-73');
let context,page;
const profile=path.join(own,'browser-source');
async function launch(offline=false,profilePath=profile){
 context=await chromium.launchPersistentContext(profilePath,{headless:true,viewport:{width:1440,height:960},acceptDownloads:true,serviceWorkers:'allow'});
 await context.setOffline(offline);
 page=context.pages()[0]||await context.newPage();
 page.setDefaultTimeout(12000);
 page.on('console',m=>{if(m.type()==='error')fs.appendFileSync(path.join(out,'console-errors.log'),new Date().toISOString()+' '+m.text()+'\n')});
 page.on('pageerror',e=>fs.appendFileSync(path.join(out,'console-errors.log'),new Date().toISOString()+' '+e.stack+'\n'));
 return {offline,url:page.url()};
}
async function restart(offline=false,profilePath=profile){await context.close();return launch(offline,profilePath)}
async function take(name){
 await page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
 await page.screenshot({path:path.join(out,name+'-viewport.png'),fullPage:false});
 const state={at:new Date().toISOString(),url:page.url(),viewport:page.viewportSize(),aria:await page.locator('body').ariaSnapshot(),geometry:await page.evaluate(()=>({width:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,scrollY,htmlFont:getComputedStyle(document.documentElement).fontSize,htmlZoom:getComputedStyle(document.documentElement).zoom,rootZoom:getComputedStyle(document.querySelector('#root')||document.body).zoom}))};
 fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(state,null,2));return state;
}
async function fonts2x(){return page.evaluate(()=>{
 const elements=[...document.querySelectorAll('body *')];
 const before=elements.map(el=>({el,size:parseFloat(getComputedStyle(el).fontSize),text:(el.innerText||'').slice(0,70)}));
 for(const x of before)x.el.style.setProperty('font-size',(x.size*2)+'px','important');
 const sample=before.filter(x=>x.el.matches('h1,h2,h3,button,input,textarea,label,p')).map(x=>({tag:x.el.tagName,text:x.text,before:x.size,after:parseFloat(getComputedStyle(x.el).fontSize),zoom:getComputedStyle(x.el).zoom}));
 return {htmlFont:getComputedStyle(document.documentElement).fontSize,htmlZoom:getComputedStyle(document.documentElement).zoom,rootZoom:getComputedStyle(document.querySelector('#root')||document.body).zoom,sample};
})}
async function login(workspace,port){
 await page.goto('http://127.0.0.1:'+port,{waitUntil:'networkidle'});
 return page.locator('body').ariaSnapshot();
}
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
(async()=>{await launch();console.log(JSON.stringify({ready:true}));for await(const line of rl){let cmd;try{cmd=JSON.parse(line);if(cmd.close){await context.close();console.log(JSON.stringify({closed:true}));break;}fs.appendFileSync(path.join(out,'actions.jsonl'),JSON.stringify({at:new Date().toISOString(),id:cmd.id,code:cmd.code})+'\n');const result=await eval('(async()=>{'+cmd.code+'})()');console.log(JSON.stringify({id:cmd.id,ok:true,result}));}catch(e){console.log(JSON.stringify({id:cmd?.id,ok:false,error:e.stack}));}}})();
