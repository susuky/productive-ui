const http = require('http');
const fs = require('fs');
const path = require('path');
const {chromium}=require('playwright');
const root=process.cwd(), pub=path.join(root,'evidence/v08/ordinary-cold-25-followup'), priv=path.join(root,'.artifacts/ordinary-cold-25-followup');
const inputs=JSON.parse(fs.readFileSync(path.join(pub,'original-input.json'),'utf8'));
fs.mkdirSync(path.join(pub,'screenshots'),{recursive:true});fs.mkdirSync(path.join(pub,'downloads'),{recursive:true});fs.mkdirSync(path.join(priv,'profiles'),{recursive:true});
const append=(name,value)=>fs.appendFileSync(path.join(pub,name),JSON.stringify(value)+'\n');
let context=null,page=null,contextName=null,seq=0;
async function closeContext(){if(context){append('lifecycle.jsonl',{at:new Date().toISOString(),event:'context-close',context:contextName});await context.close();}context=null;page=null;}
async function create(name,viewport){
 await closeContext();contextName=name;
 context=await chromium.launchPersistentContext(path.join(priv,'profiles',name),{headless:true,viewport,acceptDownloads:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 await context.exposeBinding('__oc25Observe',(source,event)=>append('native-events.jsonl',{at:new Date().toISOString(),context:name,url:source.page.url(),...event}));
 await context.addInitScript(()=>{
  for(const type of ['pointerdown','pointerup','click','keydown','input','change','submit','focusin']){
   document.addEventListener(type,e=>{const t=e.target;window.__oc25Observe({type,trusted:e.isTrusted,time:performance.now(),tag:t?.tagName,id:t?.id||'',name:t?.getAttribute?.('name')||'',label:t?.getAttribute?.('aria-label')||'',text:(t?.innerText||'').slice(0,90),valueLength:typeof t?.value==='string'?t.value.length:null,key:e.type==='keydown'?e.key:undefined});},{capture:true,passive:true});
  }
 });
 page=context.pages()[0]||await context.newPage();
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')append('browser-errors.jsonl',{at:new Date().toISOString(),context:name,type:m.type(),text:m.text()})});
 page.on('pageerror',e=>append('browser-errors.jsonl',{at:new Date().toISOString(),context:name,type:'pageerror',text:String(e)}));
 page.on('requestfailed',r=>append('requests.jsonl',{at:new Date().toISOString(),context:name,url:r.url(),failure:r.failure()}));
 page.on('download',async d=>{const n=String(++seq).padStart(3,'0')+'-'+name+'-'+d.suggestedFilename();await d.saveAs(path.join(pub,'downloads',n));append('downloads.jsonl',{at:new Date().toISOString(),context:name,path:'evidence/v08/ordinary-cold-25-followup/downloads/'+n,suggested:d.suggestedFilename(),url:d.url()})});
 page.setDefaultTimeout(7000);
 append('lifecycle.jsonl',{at:new Date().toISOString(),event:'context-create',context:name,viewport,profile:'.artifacts/ordinary-cold-25-followup/profiles/'+name});
 return {context:name,viewport};
}
async function snapshot(label){
 const s={label,at:new Date().toISOString(),context:contextName,url:page.url(),viewport:page.viewportSize(),title:await page.title(),text:await page.locator('body').innerText(),controls:await page.locator('input,textarea,select,button,a').evaluateAll(es=>es.map(e=>({tag:e.tagName,type:e.type,id:e.id,name:e.name,text:(e.innerText||'').slice(0,140),placeholder:e.getAttribute('placeholder'),aria:e.getAttribute('aria-label'),value:e.value,href:e.getAttribute('href'),rect:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}})))};
 fs.writeFileSync(path.join(pub,label+'.json'),JSON.stringify(s,null,2));return s;
}
async function shot(label){await page.screenshot({path:path.join(pub,'screenshots',label+'.png'),fullPage:false});return 'evidence/v08/ordinary-cold-25-followup/screenshots/'+label+'.png';}
async function textInput(locator,value){await locator.click();await page.keyboard.press('Control+A');await page.keyboard.insertText(value);}
async function doubleText(){
 const res=await page.evaluate(()=>{
  if(!window.__oc25Fonts)window.__oc25Fonts=new WeakMap();
  const rows=[];
  for(const e of document.querySelectorAll('*')){
   if(!(e instanceof HTMLElement)||window.__oc25Fonts.has(e))continue;
   const c=getComputedStyle(e),f=parseFloat(c.fontSize),lh=c.lineHeight;
   rows.push({tag:e.tagName,id:e.id,font:f,lineHeight:lh,element:e});
  }
  for(const r of rows){window.__oc25Fonts.set(r.element,{font:r.font,lineHeight:r.lineHeight});r.element.style.setProperty('font-size',(r.font*2)+'px','important');if(r.lineHeight!=='normal'&&Number.isFinite(parseFloat(r.lineHeight)))r.element.style.setProperty('line-height',(parseFloat(r.lineHeight)*2)+'px','important');}
  return rows.map(({element,...r})=>({...r,actualFont:getComputedStyle(element).fontSize,actualLineHeight:getComputedStyle(element).lineHeight,appearance:getComputedStyle(element).appearance}));
 });append('font-measurements.jsonl',{at:new Date().toISOString(),context:contextName,rows:res});return{elements:res.length,normal:res.filter(r=>r.lineHeight==='normal').length,root:res.find(r=>r.tag==='HTML')};
}
async function geometry(label){const v=await page.evaluate(()=>({innerWidth,innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,overflow:[...document.querySelectorAll('button,a,input,textarea,select,[role=dialog]')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&(r.x< -1||r.right>innerWidth+1)}).map(e=>({tag:e.tagName,text:(e.innerText||e.getAttribute('aria-label')||e.id).slice(0,100),x:e.getBoundingClientRect().x,width:e.getBoundingClientRect().width}))}));append('geometry.jsonl',{at:new Date().toISOString(),context:contextName,label,...v});return v;}
const helpers={create,closeContext,snapshot,shot,textInput,doubleText,geometry};
const server=http.createServer(async(req,res)=>{
 let body='';for await(const c of req)body+=c;
 const data=JSON.parse(body||'{}');const start=Date.now();append('operations.jsonl',{event:'start',at:new Date().toISOString(),id:data.id,context:contextName,code:data.code||null,action:data.action||'run'});
 try{
  let result;if(data.action==='create')result=await create(data.name,data.viewport);else if(data.action==='close')result=await closeContext();else if(data.action==='stop'){await closeContext();result={stopped:true};setTimeout(()=>server.close(()=>process.exit(0)),30);}else result=await new (Object.getPrototypeOf(async function(){}).constructor)('page','context','fs','path','inputs','pub','helpers',data.code)(page,context,fs,path,inputs,pub,helpers);
  const out={ok:true,id:data.id,ms:Date.now()-start,result};append('operations.jsonl',{event:'end',at:new Date().toISOString(),context:contextName,...out});res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(out));
 }catch(e){const out={ok:false,id:data.id,ms:Date.now()-start,error:String(e),stack:e.stack};append('operations.jsonl',{event:'end',at:new Date().toISOString(),context:contextName,...out});res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(out));}
});
server.listen(0,'127.0.0.1',()=>{const port=server.address().port;fs.writeFileSync(path.join(priv,'worker.json'),JSON.stringify({port,pid:process.pid,started:new Date().toISOString()}));append('lifecycle.jsonl',{at:new Date().toISOString(),event:'worker-start',port,pid:process.pid});console.log(JSON.stringify({port,pid:process.pid}));});
process.on('SIGTERM',async()=>{await closeContext();server.close(()=>process.exit(0));});

const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const previews=[];
for(const [kind,folder] of [['after','docs/studies/stillwork/refinement-28'],['before','evidence/v08/ordinary-cold-25-followup/source-before/home27']]){
 const staticServer=http.createServer((req,res)=>{
  let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'');
  if(!pathname||pathname.endsWith('/'))pathname+='index.html';
  let file=path.resolve(root,folder,pathname);
  if(!file.startsWith(path.resolve(root,folder)+path.sep)){res.writeHead(403);return res.end();}
  if(!fs.existsSync(file))file=path.resolve(root,'docs',pathname);
  if(!file.startsWith(path.resolve(root,'docs')+path.sep)&&!file.startsWith(path.resolve(root,folder)+path.sep)){res.writeHead(403);return res.end();}
  if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end('Not found');}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);
 });
 staticServer.listen(kind==='after'?37003:36335,'127.0.0.1',()=>{const value={kind,port:staticServer.address().port,pid:process.pid,folder};previews.push(value);fs.writeFileSync(path.join(priv,'previews.json'),JSON.stringify(previews));console.log(JSON.stringify({preview:value}));});
}
const readline=require('readline');
const lines=readline.createInterface({input:process.stdin});let work=Promise.resolve();
lines.on('line',line=>{work=work.then(async()=>{try{const p=server.address().port;const response=await fetch('http://127.0.0.1:'+p,{method:'POST',body:line});console.log(await response.text());}catch(error){console.log(JSON.stringify({bridgeError:String(error)}));}});});
