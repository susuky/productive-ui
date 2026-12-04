import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,extname,relative,sep} from 'node:path';
import {chromium} from 'playwright';
const root=resolve('.'),batch=JSON.parse(await readFile(process.env.QUEUE_BATCH||'docs/arena/v08/batch.json','utf8'));
const output=process.env.QUEUE_ENTRY_RECORD||'docs/arena/v08/entry-captures.json';
let records=[];try{records=JSON.parse(await readFile(output,'utf8')).records}catch{}
const browser=await chromium.launch({headless:true,channel:'chrome',args:['--disable-dev-shm-usage']});
try {for(const run of batch.runs){
 let meta;try{meta=JSON.parse(await readFile(resolve(run.workdir,'run.json'),'utf8'))}catch{continue}
 if(meta.status!=='completed'||records.some(r=>r.id===run.id))continue;
 const server=createServer(async(req,res)=>{try{let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const f=resolve(run.workdir,'.'+pathname+(pathname.endsWith('/')?'index.html':''));const rel=relative(run.workdir,f);if(rel==='..'||rel.startsWith('..'+sep)){res.writeHead(403);res.end();return}res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'})[extname(f)]||'application/octet-stream');res.end(await readFile(f))}catch{res.writeHead(404);res.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const record={id:run.id,arm:run.arm,repetition:run.repetition,views:[]};
 try{for(const [name,viewport] of [['desktop',{width:1440,height:900}],['mobile',{width:390,height:640}]]){
  const c=await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',locale:'en-US',timezoneId:'UTC',serviceWorkers:'block'}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.clock.setFixedTime(new Date('2026-12-04T12:00:00Z'));await p.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const image='images/'+run.id+'-entry-'+name+'.png';await p.screenshot({path:resolve('docs/arena',image)});record.views.push({name,viewport,image,errors,overflow:await p.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-innerWidth))});await c.close();
 }}finally{await new Promise(r=>server.close(r))}
 records.push(record);await writeFile(output,JSON.stringify({method:'Normal unfiltered entry, new browser storage, original eight records, identical viewport and fixed time. These frames supplement the active-task evaluator views without replacing them.',records},null,2)+'\n');console.log(run.id);
}}finally{await browser.close()}
