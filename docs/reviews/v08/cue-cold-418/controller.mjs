import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import readline from 'node:readline';
import vm from 'node:vm';
import { chromium } from 'playwright';
const root=process.cwd();
const evidence=path.join(root,'evidence/v08/cue-cold-418');
fs.mkdirSync(evidence,{recursive:true});
fs.mkdirSync(path.join(evidence,'downloads'),{recursive:true});
fs.mkdirSync(path.join(evidence,'screens'),{recursive:true});
const source=path.join(root,'docs/reviews/v08/actual-refinement-411/candidate');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.woff':'font/woff','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.json':'application/json'};
const server=http.createServer((req,res)=>{let p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(p==='/')p='/index.html'; const f=path.join(source,p);fs.readFile(f,(err,data)=>{if(err){res.writeHead(404);res.end('Not found');return;}res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});res.end(data);});});
await new Promise((resolve,reject)=>server.listen(28200,'127.0.0.1',resolve).once('error',reject));
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1440,height:900},locale:'zh-TW',acceptDownloads:true});
const page=await context.newPage();
page.setDefaultTimeout(8000);
const eventlog=path.join(evidence,'actions.ndjson');
function log(v){const line=JSON.stringify({at:new Date().toISOString(),...v});fs.appendFileSync(eventlog,line+'\n');process.stdout.write(line+'\n');}
const capture=async(name,p=globalThis.page)=>{const img=path.join(evidence,'screens',name+'.jpg');await p.screenshot({path:img,quality:82,type:'jpeg',fullPage:false});const dom=await p.locator('body').ariaSnapshot();fs.writeFileSync(path.join(evidence,'screens',name+'.txt'),dom);return {image:img,snapshot:dom};};
const close=async()=>{await browser.close();await new Promise(r=>server.close(r));const receipt={closedAt:new Date().toISOString(),browserClosed:!browser.isConnected(),serverListening:server.listening,port:28200,headed:false,controllerExitPlanned:0};fs.writeFileSync(path.join(evidence,'close-receipt.json'),JSON.stringify(receipt,null,2));log({type:'close',receipt});process.exitCode=0;};
Object.assign(globalThis,{fs,path,root,evidence,source,browser,context,page,capture,log,close});
log({type:'ready',pid:process.pid,port:28200,source,freeGB:Math.round(Number(fs.statfsSync(root).bavail)*Number(fs.statfsSync(root).bsize)/1e9*10)/10,usedPercent:Math.round((1-Number(fs.statfsSync(root).bavail)/Number(fs.statfsSync(root).blocks))*100)});
for await(const line of readline.createInterface({input:process.stdin,crlfDelay:Infinity})){if(!line.trim())continue;let cmd;try{cmd=JSON.parse(line);log({type:'start',id:cmd.id,code:cmd.code});const result=await vm.runInThisContext('(async()=>{'+cmd.code+'\n})()',{filename:cmd.id+'.mjs'});log({type:'result',id:cmd.id,result:result??null});if(cmd.close){break;}}catch(e){log({type:'failure',id:cmd?.id||null,error:String(e),stack:e.stack});}}
if(browser.isConnected())await close();
