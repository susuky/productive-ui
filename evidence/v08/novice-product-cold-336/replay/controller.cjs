const {chromium}=require('/home/nvidia/ping/productive-ui/node_modules/playwright');
const fs=require('fs'),path=require('path'),http=require('http'),cp=require('child_process');
const base='/home/nvidia/ping/productive-ui/.artifacts/novice-product-cold-336';
const evidence='/home/nvidia/ping/productive-ui/evidence/v08/novice-product-cold-336';
const xvfb=cp.spawn('Xvfb',[':336','-screen','0','1600x1200x24','-nolisten','tcp'],{stdio:'ignore'});
const C={};let seq=100,chain=Promise.resolve();
const exe='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
async function launch(name,{width=1440,height=1000,touch=false,offline=false,port=26620,profile=name}={}){
 const context=await chromium.launchPersistentContext(path.join(base,'profiles',profile),{executablePath:exe,headless:false,viewport:{width,height},acceptDownloads:true,hasTouch:touch,offline,env:{...process.env,DISPLAY:':336'},args:['--no-sandbox','--disable-dev-shm-usage','--no-first-run','--disable-background-networking']});
 const page=context.pages()[0]||await context.newPage();C[name]={context,page,port,profile};
 page.setDefaultTimeout(12000);
 page.on('pageerror',e=>fs.appendFileSync(path.join(base,'browser-errors.jsonl'),JSON.stringify({name,error:String(e),at:new Date().toISOString()})+'\n'));
 await page.goto('http://127.0.0.1:'+port+'/');
 await page.waitForTimeout(800);
 return {name,pages:context.pages().length,body:(await page.locator('body').innerText()).slice(0,16000)};
}
async function shot(name,label,fullPage=false){let p=C[name].page;await p.screenshot({path:path.join(evidence,label+'.png'),fullPage});return {file:label+'.png',body:(await p.locator('body').innerText()).slice(0,14000),url:p.url()};}
async function values(name){return C[name].page.locator('input,textarea,select,button,a').evaluateAll(es=>es.map(e=>({tag:e.tagName,type:e.type,id:e.id,name:e.name,text:(e.innerText||'').slice(0,160),label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),value:e.value,disabled:e.disabled})))}
async function download(name,action,dest){const [d]=await Promise.all([C[name].page.waitForEvent('download'),action()]);const file=path.join(base,'downloads',dest||d.suggestedFilename());fs.mkdirSync(path.dirname(file),{recursive:true});await d.saveAs(file);return {path:file,suggested:d.suggestedFilename(),failure:await d.failure(),bytes:fs.statSync(file).size};}
const srv=http.createServer((req,res)=>{if(req.method!=='POST'){res.end('336 controller');return}let data='';req.on('data',d=>data+=d);req.on('end',()=>{chain=chain.then(async()=>{const n=++seq;let q,result;try{q=JSON.parse(data);fs.writeFileSync(path.join(base,'ops',String(n).padStart(3,'0')+'-input.json'),JSON.stringify(q,null,2));const v=await eval('(async()=>{'+q.code+'})()');result={ok:true,seq:n,value:v};}catch(e){result={ok:false,seq:n,error:String(e),stack:e.stack};}fs.writeFileSync(path.join(base,'ops',String(n).padStart(3,'0')+'-result.json'),JSON.stringify(result,null,2));res.setHeader('Content-Type','application/json');res.end(JSON.stringify(result));});});});
fs.mkdirSync(path.join(base,'ops'),{recursive:true});
srv.listen(26621,'127.0.0.1',()=>console.log(JSON.stringify({controller:26621,pid:process.pid})));
async function cleanup(){for(const c of Object.values(C))await c.context.close().catch(()=>{});xvfb.kill('SIGTERM');srv.close();process.exit(0);}
process.on('SIGTERM',cleanup);process.on('SIGINT',cleanup);
