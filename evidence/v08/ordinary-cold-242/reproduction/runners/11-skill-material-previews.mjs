import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {capture,BASE,EVIDENCE,ROOT} from './harness.mjs';
const require=createRequire(ROOT+'/package.json'), {chromium}=require('playwright');
const PKG=BASE+'/installed-package/skills/productive-ui';
const OUT=BASE+'/skill-exercise';
const PY='/home/nvidia/ping/markword/.venv/bin/python';
const {auditInterface}=await import(PKG+'/scripts/audit-interface.mjs');
async function run(args,tag){
 const result=await new Promise((resolve,reject)=>{
  const child=spawn(PY,args,{cwd:ROOT,stdio:['ignore','pipe','pipe']});
  let stdout='',stderr='';
  child.stdout.on('data',d=>stdout+=d);child.stderr.on('data',d=>stderr+=d);
  child.once('error',reject);child.once('close',(code,signal)=>resolve({code,signal,stdout,stderr}));
 });
 fs.writeFileSync(EVIDENCE+'/skill/'+tag+'.stdout',result.stdout);
 fs.writeFileSync(EVIDENCE+'/skill/'+tag+'.stderr',result.stderr);
 console.log(JSON.stringify({command:PY,args,tag,...result}));
 if(result.code!==0) throw new Error(tag+' exited '+result.code);
}
let server,context;
try{
 for(const layout of ['split','stack']) await run([PKG+'/scripts/design-catalog.py','materialize','--style','field-notes','--intent',OUT+'/intent-'+layout+'.json','--out',OUT+'/variant-'+layout],'materialize-'+layout);
 const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml'};
 server=http.createServer((req,res)=>{
  let file=path.join(OUT,decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory()) file=path.join(file,'index.html');
  fs.readFile(file,(error,data)=>{if(error){res.statusCode=404;res.end('Not found');return;}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(data);});
 });
 await new Promise(resolve=>server.listen(24920,'127.0.0.1',resolve));
 context=await chromium.launchPersistentContext(BASE+'/profile/skill-material-preview',{headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage'],viewport:{width:1440,height:960},locale:'zh-TW'});
 const page=context.pages()[0]||await context.newPage();
 for(const layout of ['split','stack']){
  for(const [name,width,height] of [['desktop',1440,960],['mobile',390,844]]){
   await page.setViewportSize({width,height});
   await page.goto('http://127.0.0.1:24920/variant-'+layout+'/material-preview.html',{waitUntil:'networkidle'});
   await page.evaluate(()=>document.fonts.ready);
   await capture(page,'skill-materials',layout+'-'+name);
   const audit=await page.evaluate(auditInterface,{root:'body'});
   fs.writeFileSync(EVIDENCE+'/skill/material-'+layout+'-'+name+'-audit.json',JSON.stringify(audit,null,2));
   console.log(JSON.stringify({layout,viewport:name,findings:audit.findings,manual:audit.manual}));
  }
 }
}finally{
 if(context) await context.close();
 if(server) await new Promise(resolve=>server.close(resolve));
}
