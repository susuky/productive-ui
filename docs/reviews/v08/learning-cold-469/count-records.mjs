import fs from 'node:fs/promises';
import path from 'node:path';
const root=process.cwd(),scope='learning-cold-469',base=path.join(root,'evidence/v08',scope);
const sources=[
 {name:'Kanso 461',task:'d0e0d4e5c9294172bb9e733952aebe89',process:'bc452ed6f3564d428ee3c457c02f81cd',bytes:258258,raw:'controller-461.ndjson',modules:'docs/reviews/v08/kanso-refinement-461',kind:'kanso'},
 {name:'Atlas 463',task:'a13d9b3174ce4cf790ae55834bcf0a61',process:'f1007df820d5446c847a361277c7ec25',bytes:127027,raw:'controller-463.ndjson',modules:'docs/reviews/v08/atlas-design-463/steps',kind:'atlas'}
];
const summary=[],events=[];
for(const source of sources){
 const text=await fs.readFile(path.join(base,'private',source.raw),'utf8'),lines=text.split(/\r?\n/),records=[];
 for(let i=0;i<lines.length;i++)if(lines[i].trim())records.push({line:i+1,event:JSON.parse(lines[i])});
 const starts=records.filter(({event:e})=>source.kind==='kanso'?!!e.stepStart:e.type==='command-start'&&e.action==='step');
 const inputs=records.filter(({event:e})=>source.kind==='kanso'?Object.keys(e).length===1&&!!e.step:!e.type&&e.action==='step');
 const failures=records.filter(({event:e})=>!!e.stepFailure||e.type==='command-failed');
 const runs=records.filter(({event:e})=>!!e.childFinished||e.type==='run-complete');
 const modules=await fs.readdir(path.join(root,source.modules));
 const repeated=new Map();for(const {line,event}of inputs){const key=JSON.stringify(event);const found=repeated.get(key)||[];found.push(line);repeated.set(key,found);}
 const names=starts.map(({event:e})=>e.stepStart||e.file),freq=new Map();for(const name of names)freq.set(name,(freq.get(name)||0)+1);
 for(const {line,event:e}of starts)events.push({source:source.name,line,date:e.time||'2026-12-10',kind:'step-start',module:e.stepStart||e.file});
 for(const {line,event:e}of failures){const f=e.stepFailure||e;events.push({source:source.name,line,date:f.at||e.time,kind:'caught-failure',module:f.command.step||f.command.file,error:f.error.split('\n')[0]});}
 for(const {line,event:e}of runs)events.push({source:source.name,line,date:e.time||'2026-12-10',kind:'logged-child-completion',name:e.childFinished||e.name,exitCode:e.code});
 summary.push({name:source.name,task:source.task,process:source.process,terminalCursor:source.bytes,date:'2026-12-10',parsedRecords:records.length,stepInvocations:starts.length,uniqueInvokedModules:new Set(names).size,authoredNumberedModules:modules.filter(n=>/^\d\d-.*\.mjs$/.test(n)).length,caughtFailures:failures.length,loggedChildCompletions:runs.length,loggedChildNonzeroExits:runs.filter(({event:e})=>e.code!==0).length,repeatedModuleCalls:Object.fromEntries([...freq].filter(([,n])=>n>1)),exactRepeatedStepRequests:[...repeated.values()].filter(a=>a.length>1),skillInvocationCount:'Not present in controller schema',completeUserMessageCount:'Not present in controller schema'});
}
const report={scope:'Two complete supplied controller executions and all their authored numbered modules, not full chat sessions',sources:summary,totals:{stepInvocations:summary.reduce((n,s)=>n+s.stepInvocations,0),authoredNumberedModules:summary.reduce((n,s)=>n+s.authoredNumberedModules,0),caughtFailures:summary.reduce((n,s)=>n+s.caughtFailures,0),loggedChildCompletions:summary.reduce((n,s)=>n+s.loggedChildCompletions,0)},events};
await fs.mkdir(base,{recursive:true});await fs.writeFile(path.join(base,'execution-counts.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({sources:summary,totals:report.totals}));
