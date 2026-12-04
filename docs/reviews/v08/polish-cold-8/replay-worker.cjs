const fs = require('fs');
const path = require('path');
const http = require('http');
const readline = require('readline');
const { chromium } = require('playwright');
const out = path.resolve('docs/reviews/v08/polish-cold-8');
fs.mkdirSync(out, {recursive:true});
const started = new Date().toISOString();
const events = [];
const note = (event) => { const r={at:new Date().toISOString(),...event}; events.push(r); fs.appendFileSync(path.join(out,'events.jsonl'),JSON.stringify(r)+'\n'); };
const root = path.resolve('.artifacts/mend-seventh-cold');
const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.json':'application/json'};
const server = http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 let p=path.join(root,pathname); if(p.endsWith('/')) p+='index.html';
 fs.readFile(p,(err,data)=>{if(err){res.writeHead(404);res.end('Not found');}else{res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});res.end(data);}});
});
let browser;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const port=server.address().port;
 browser = await chromium.launch({headless:true});
 globalThis.contexts={}; globalThis.pages={};
 for(const name of ['a','b','s']){
  const c=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
  const p=await c.newPage(); contexts[name]=c; pages[name]=p;
  p.on('pageerror',e=>note({kind:'pageerror',page:name,message:e.message}));
  p.on('console',m=>{if(m.type()==='error')note({kind:'console-error',page:name,message:m.text()})});
  p.on('response',r=>{if(r.status()>=400)note({kind:'http-error',page:name,status:r.status(),url:r.url()})});
  p.on('download',async d=>{let fn=name+'-'+d.suggestedFilename();await d.saveAs(path.join(out,fn));note({kind:'download',page:name,name:fn,suggested:d.suggestedFilename(),bytes:fs.statSync(path.join(out,fn)).size});});
 }
 globalThis.snap=async(name,label)=>{const file=path.join(out,label+'.png');await pages[name].screenshot({path:file});note({kind:'screenshot',page:name,file:label+'.png'});return {file:label+'.png'};};
 globalThis.textUI=async(name)=>await pages[name].locator('body').innerText();
 globalThis.ui=async(name)=>await pages[name].locator('button,input,select,textarea,[role="slider"]').evaluateAll(es=>es.map(e=>({tag:e.tagName,type:e.type,role:e.getAttribute('role'),label:e.getAttribute('aria-label'),text:(e.innerText||'').trim().slice(0,150),value:e.value,id:e.id,placeholder:e.getAttribute('placeholder')})));
 globalThis.base='http://127.0.0.1:'+port;
 globalThis.finish=async()=>{note({kind:'finished',started});await browser.close();server.close();process.exit(0)};
 const timer=setTimeout(async()=>{note({kind:'timeout'});await finish()},1500000);timer.unref();
 const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
 for await (const line of rl) {
  if(!line.trim())continue;
  const {id,code}=JSON.parse(line);
  fs.appendFileSync(path.join(out,'replay.jsonl'),JSON.stringify({id,code})+'\n');
  try {const result=await eval('(async()=>{'+code+'})()'); console.log(JSON.stringify({id,ok:true,result}));}
  catch(e){note({kind:'action-error',id,message:e.message});console.log(JSON.stringify({id,ok:false,error:e.stack}));}
 }
 await finish();
})().catch(e=>{console.error(e.stack);server.close();process.exit(1)});
