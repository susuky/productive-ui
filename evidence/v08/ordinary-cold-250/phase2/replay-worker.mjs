import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire('/home/nvidia/ping/productive-ui/package.json');
const {chromium}=require('playwright');
const root='/home/nvidia/ping/productive-ui';
const evidenceBase=path.join(root,'evidence/v08/ordinary-cold-250/phase2');
const art=path.join(root,'.artifacts/ordinary-cold-250/phase2/replays',new Date().toISOString().replace(/[:.]/g,'-'));
const app=path.resolve(process.argv[2]||path.join(evidenceBase,'final-source'));
const ev=path.join(art,'evidence');
const skill=path.join(evidenceBase,'frozen-installed-package');
for(const p of [art,app,ev,...['captures','runs','runners','downloads'].map(x=>path.join(ev,x))])fs.mkdirSync(p,{recursive:true});
const inputs=JSON.parse(fs.readFileSync(path.join(evidenceBase,'ordinary-inputs.json'),'utf8'));
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname);let file=path.resolve(app,'.'+name);if(!file.startsWith(app+path.sep)&&file!==app){res.writeHead(403).end();return}if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');if(!fs.existsSync(file)){res.writeHead(404).end('Not found');return}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(fs.readFileSync(file));});
await new Promise(r=>server.listen(25106,'127.0.0.1',r));
const context=await chromium.launchPersistentContext(path.join(art,'profile'),{headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',viewport:{width:1440,height:960},args:['--no-sandbox'],acceptDownloads:true});
const page=context.pages()[0]||await context.newPage();
page.on('pageerror',error=>fs.appendFileSync(path.join(ev,'events.jsonl'),JSON.stringify({at:new Date().toISOString(),type:'pageerror',message:error.message,url:page.url()})+'\n'));
let sequence=0;
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
let busy=false;
const control=http.createServer(async(req,res)=>{let body='';for await(const b of req)body+=b;let q;try{q=JSON.parse(body)}catch{res.writeHead(400).end('bad json');return}
if(q.action==='close'){await context.close();server.close();res.end(JSON.stringify({closed:true}));control.close();return}
if(busy){res.writeHead(409).end('busy');return}busy=true;
const label='p2-'+String(++sequence).padStart(3,'0')+'-'+q.label.replace(/[^a-zA-Z0-9-]/g,'-');
const snap=async(tag,fullPage=false)=>{await page.screenshot({path:path.join(ev,'captures',label+'-'+tag+'.jpg'),type:'jpeg',quality:88,fullPage});const detail={capture:path.relative(root,path.join(ev,'captures',label+'-'+tag+'.jpg')),url:page.url(),title:await page.title(),viewport:page.viewportSize(),aria:await page.locator('body').ariaSnapshot(),body:await page.locator('body').innerText(),controls:await page.locator('button,input,textarea,select,a,summary').evaluateAll(es=>es.map(e=>({tag:e.tagName,type:e.type,text:(e.innerText||'').slice(0,150),label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),value:e.value,href:e.getAttribute('href')})))};fs.writeFileSync(path.join(ev,'captures',label+'-'+tag+'.json'),JSON.stringify(detail,null,2));return detail};
fs.writeFileSync(path.join(ev,'runners',label+'.js'),q.script);
let result;try{result=await new AsyncFunction('page','context','snap','inputs','art','app','ev','skill','require',q.script)(page,context,snap,inputs,art,app,ev,skill,require)}catch(error){result={error:error.stack,firstFailure:true,capture:await snap('first-failure').catch(()=>null)}}
const record={label,at:new Date().toISOString(),result};fs.writeFileSync(path.join(ev,'runs',label+'.json'),JSON.stringify(record,null,2));res.setHeader('Content-Type','application/json');res.end(JSON.stringify(record));busy=false;});
await new Promise(r=>control.listen(25109,'127.0.0.1',r));
console.log(JSON.stringify({ready:true,pid:process.pid,app,art,port:25106,control:25109}));
