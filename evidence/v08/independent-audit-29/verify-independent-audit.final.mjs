#!/usr/bin/env node
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {EventEmitter,once} from 'node:events';

const repo=fileURLToPath(new URL('..',import.meta.url));
const out=resolve(process.env.PUI_AUDIT_EVIDENCE||resolve(repo,'.artifacts/independent-audit'));
const fixture=resolve(out,'source'), reports=resolve(out,'reports');
await mkdir(fixture,{recursive:true});await mkdir(reports,{recursive:true});
const bad='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Interface audit consumer</title><style>body{margin:32px;color:#17241d;background:#fff;font:18px/1.6 system-ui}h1{font-size:32px}button{font:inherit;min-height:44px;padding:8px 16px;color:#17241d;background:#fff;border:1px solid #17241d}</style></head><body><main><h1>Reading list</h1><p>Choose the books you want to keep.</p><button aria-pressed="sometimes">Save this book</button></main></body></html>';
const good=bad.replace('aria-pressed="sometimes"','aria-pressed="false"');
const file=resolve(fixture,'index.html'), latest=resolve(reports,'latest.json');
await writeFile(file,bad);await writeFile(resolve(reports,'before.html'),bad);
const server=createServer(async(req,res)=>{
 if(req.url==='/favicon.ico'){res.writeHead(204);res.end();return;}
 res.writeHead(200,{'content-type':'text/html;charset=utf-8','cache-control':'no-store'});
 res.end(await readFile(file));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/';
const cli=resolve(repo,'skills/productive-ui/scripts/audit-page.mjs');
function run(args){
 return new Promise((resolve,reject)=>{
  const proc=spawn(process.execPath,[cli,url,...args],{cwd:repo,stdio:['ignore','pipe','pipe']});
  let stdout='',stderr='';proc.stdout.on('data',s=>stdout+=s);proc.stderr.on('data',s=>stderr+=s);
  proc.once('error',reject);proc.once('close',exitCode=>resolve({exitCode,stdout,stderr}));
 });
}
const checks=[],events=[],signal=new EventEmitter(),completed=new Map();
let watcher,watchLog='',buffer='';
function nextRun(run){
 if(completed.has(run))return Promise.resolve(completed.get(run));
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{signal.off('complete',on);reject(new Error('No completed watched audit '+run));},45000);
  function on(row){if(row.run===run){clearTimeout(timer);signal.off('complete',on);resolve(row);}}
  signal.on('complete',on);
 });
}
try{
 const own=await run(['--out',resolve(reports,'original-engine.json')]);
 await writeFile(resolve(reports,'original-engine-process.json'),JSON.stringify(own,null,2)+'\n');
 assert.equal(own.exitCode,0);
 assert.equal(JSON.parse(await readFile(resolve(reports,'original-engine.json'),'utf8')).findings.length,0);
 checks.push('The original rendered engine observes the page but does not report the malformed ARIA value.');
 const sarifRun=await run(['--axe','--format','sarif','--out',resolve(reports,'independent.sarif')]);
 assert.equal(sarifRun.exitCode,2);
 const sarif=JSON.parse(await readFile(resolve(reports,'independent.sarif'),'utf8'));
 assert(sarif.runs[0].results.some(r=>r.ruleId==='axe:aria-valid-attr-value'));
 assert(sarif.runs[0].properties.independentAudit.violations.length>0);
 checks.push('The independent engine reports the actual malformed ARIA value in SARIF with original engine results.');
 watcher=spawn(process.execPath,[resolve(repo,'skills/productive-ui/scripts/watch-interface.mjs'),url,'--watch',fixture,'--axe','--ready','button','--out',latest],{cwd:repo,stdio:['ignore','pipe','pipe']});
 watcher.stdout.on('data',chunk=>{
  watchLog+=chunk;buffer+=chunk;
  let at;while((at=buffer.indexOf('\n'))>=0){
   const line=buffer.slice(0,at);buffer=buffer.slice(at+1);
   try{const row=JSON.parse(line);events.push(row);if(row.event==='audit-complete'){completed.set(row.run,row);signal.emit('complete',row);}}catch{}
  }
 });
 watcher.stderr.on('data',chunk=>watchLog+=chunk);
 const first=await nextRun(1);assert.equal(first.exitCode,2);
 await copyFile(latest,resolve(reports,'watched-before.json'));
 const before=JSON.parse(await readFile(latest,'utf8'));
 assert(before.findings.some(f=>f.rule==='axe:aria-valid-attr-value'));
 assert(before.independentAudit.passes.length>0);
 checks.push('Starting the watcher runs both engines and retains violations, passes and manual-review results.');
 await writeFile(file,good);await writeFile(resolve(reports,'after.html'),good);
 const second=await nextRun(2);assert.equal(second.exitCode,0);
 await copyFile(latest,resolve(reports,'watched-after.json'));
 const after=JSON.parse(await readFile(latest,'utf8'));
 assert.equal(after.findings.length,0);assert.equal(after.independentAudit.violations.length,0);
 assert(events.some(row=>row.event==='audit-start'&&row.run===2&&row.changed.includes(file)));
 checks.push('Editing the real preview source triggers a second audit automatically; the fixed page has no findings.');
 const closing=once(watcher,'close');watcher.kill('SIGTERM');await closing;
 const result={passed:checks.length,checks,events,engine:after.independentAudit.testEngine,originalEngineFindings:0,independentBefore:before.independentAudit.violations.map(v=>({id:v.id,nodes:v.nodes.length})),independentAfter:after.independentAudit.violations};
 await writeFile(resolve(out,'verification.json'),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result,null,2));
}finally{
 if(watcher&&watcher.exitCode===null){watcher.kill('SIGTERM');await once(watcher,'close');}
 await writeFile(resolve(out,'watch-process.log'),watchLog);
 await new Promise(resolve=>server.close(resolve));
}
