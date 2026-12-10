import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import readline from 'node:readline';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const root=process.cwd();
const scope='actual-refinement-423';
const evidence=path.join(root,'evidence/v08',scope);
const runtime=path.join(root,'.artifacts',scope);
const sourceBefore=path.join(root,'docs/reviews/v08/actual-refinement-411/candidate');
const sourceAfter=path.join(root,'docs/reviews/v08',scope,'candidate');
const nativeInput=path.join(root,'evidence/v08/cue-cold-418/downloads/28-touch-continued-complete-native-final.json');
const disk=()=>{const s=fs.statfsSync(root);return {usedPercent:(1-Number(s.bavail)/Number(s.blocks))*100,availableBytes:Number(s.bavail)*Number(s.bsize)}};
if(disk().usedPercent>=80)throw Error('Root disk must remain below80%; allocation was not started.');
for(const p of [runtime,evidence,path.join(evidence,'downloads'),path.join(evidence,'screens')])fs.mkdirSync(p,{recursive:true});
// The unchanged 25KB font is a required source dependency, copied once into the final candidate.
fs.mkdirSync(path.join(sourceAfter,'fonts'),{recursive:true});
if(!fs.existsSync(path.join(sourceAfter,'fonts/manrope-latin.woff2')))fs.copyFileSync(path.join(sourceBefore,'fonts/manrope-latin.woff2'),path.join(sourceAfter,'fonts/manrope-latin.woff2'));
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.woff':'font/woff','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.json':'application/json'};
function serve(source,port){const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');const pathname=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);const file=path.resolve(source,'.'+pathname);if(!file.startsWith(source+path.sep)){res.writeHead(404);res.end('Not found');return}fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);res.end('Not found');return}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(data)})});return new Promise((resolve,reject)=>server.listen(port,'127.0.0.1',()=>resolve(server)).once('error',reject))}
const beforeServer=await serve(sourceBefore,28600),afterServer=await serve(sourceAfter,28601);
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1440,height:900},locale:'zh-TW',timezoneId:'Asia/Taipei',acceptDownloads:true});
const beforePage=await context.newPage(),afterPage=await context.newPage();
for(const p of [beforePage,afterPage])p.setDefaultTimeout(8000);
const eventlog=path.join(evidence,'actions.ndjson');
function log(value){const line=JSON.stringify({at:new Date().toISOString(),...value});fs.appendFileSync(eventlog,line+'\n');process.stdout.write(line+'\n')}
const capture=async(name,p=globalThis.page,fullPage=false)=>{const image=path.join(evidence,'screens',name+'.jpg');await p.screenshot({path:image,quality:84,type:'jpeg',fullPage});const snapshot=await p.locator('body').ariaSnapshot();fs.writeFileSync(path.join(evidence,'screens',name+'.txt'),snapshot);return {image,snapshot}};
const rosterMetrics=async(p=globalThis.page)=>p.evaluate(()=>{const list=document.querySelector('#shows'),aside=document.querySelector('aside'),work=document.querySelector('#work'),limit=list.getBoundingClientRect();return {viewport:{width:innerWidth,height:innerHeight},localDate:new Date().toLocaleDateString('en-CA'),roster:{width:aside.getBoundingClientRect().width,top:limit.top,bottom:limit.bottom,clientHeight:list.clientHeight,scrollHeight:list.scrollHeight,scrollTop:list.scrollTop},work:{width:work.getBoundingClientRect().width},items:[...list.querySelectorAll('[data-show]')].map(el=>{const r=el.getBoundingClientRect(),title=el.querySelector('strong'),t=title.getBoundingClientRect(),line=parseFloat(getComputedStyle(title).lineHeight);return {id:el.dataset.show,title:title.textContent,current:el.getAttribute('aria-current'),top:r.top,bottom:r.bottom,height:r.height,titleLines:Math.round(t.height/line),fullyVisible:r.top>=Math.max(0,limit.top)&&r.bottom<=Math.min(innerHeight,limit.bottom)}})}});
const importWork=async(p=globalThis.page,file=nativeInput)=>{await p.getByRole('button',{name:'資料',exact:true}).click();await p.locator('#import').setInputFiles(file);await p.getByRole('button',{name:'匯入這份資料',exact:true}).click();await p.locator('.show-top').waitFor();await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));return rosterMetrics(p)};
const downloadWork=async(name,p=globalThis.page)=>{await p.getByRole('button',{name:'資料',exact:true}).click();const ready=p.waitForEvent('download');await p.getByRole('button',{name:'下載全部資料',exact:true}).click();const file=await ready,dest=path.join(evidence,'downloads',name+'.json');await file.saveAs(dest);await p.getByRole('button',{name:'關閉資料',exact:true}).click();return {path:dest,native:JSON.parse(fs.readFileSync(dest,'utf8'))}};
const run=async(command,args=[],label='command')=>new Promise(resolve=>{const child=spawn(command,args,{cwd:root,stdio:['ignore','pipe','pipe']});let output='';child.stdout.on('data',s=>output+=s);child.stderr.on('data',s=>output+=s);child.on('close',code=>{fs.writeFileSync(path.join(evidence,label+'.log'),output);resolve({command,args,exitCode:code,output})})});
const close=async()=>{await browser.close();await Promise.all([beforeServer,afterServer].map(s=>new Promise(resolve=>s.close(resolve))));const receipt={closedAt:new Date().toISOString(),browserClosed:!browser.isConnected(),servers:[{port:28600,listening:beforeServer.listening},{port:28601,listening:afterServer.listening}],headed:false,displayAllocated:false,disk:disk(),controllerExitPlanned:0};fs.writeFileSync(path.join(evidence,'close-receipt.json'),JSON.stringify(receipt,null,2));log({type:'close',receipt});process.exitCode=0};
Object.assign(globalThis,{fs,path,spawn,root,evidence,runtime,sourceBefore,sourceAfter,nativeInput,browser,context,beforePage,afterPage,page:beforePage,capture,rosterMetrics,importWork,downloadWork,run,log,close});
log({type:'ready',pid:process.pid,ports:[28600,28601],headless:true,sources:{before:sourceBefore,after:sourceAfter},nativeInput,disk:disk()});
for await(const line of readline.createInterface({input:process.stdin,crlfDelay:Infinity})){if(!line.trim())continue;let command;try{command=JSON.parse(line);log({type:'start',id:command.id,code:command.code});const result=await vm.runInThisContext('(async()=>{'+command.code+'\n})()',{filename:command.id+'.mjs'});log({type:'result',id:command.id,result:result??null});if(command.close)break}catch(error){log({type:'failure',id:command?.id||null,error:String(error),stack:error.stack})}}
if(browser.isConnected())await close();
