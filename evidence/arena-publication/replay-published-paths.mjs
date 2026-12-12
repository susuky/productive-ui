// Replay the frozen path outcomes against actual published assets.
import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=process.cwd(),args=process.argv.slice(2),ids=args.length?args:['path-alternatives-candidate-1','path-alternatives-frontend-design-1'];
const out=resolve('.artifacts/confirmation-public-paths');await mkdir(out,{recursive:true});
let text=await readFile('scripts/arena-evaluate-confirmation.mjs','utf8');
for(const [from,to] of [["origin='http://127.0.0.1:'+server.address().port;","origin=new URL(run.liveURL).origin;"],["url:origin+'/'+basename(entry)","url:run.liveURL"]]){if(text.split(from).length!==2)throw Error('Expected one navigation site: '+from);text=text.replace(from,to);}
const file=join(out,'published-evaluator.mjs');await writeFile(file,text);
const {evaluateConfirmation}=await import(pathToFileURL(file));
const results=[];
try{for(const id of ids){
const run=JSON.parse(await readFile('docs/arena/runs/'+id+'.json','utf8'));if(run.task!=='path-alternatives'||run.replayOf)throw Error('Supply original Path submission IDs');
run.liveURL='https://susuky.github.io/productive-ui/arena/'+run.source;
const result=await evaluateConfirmation(run,{root,out:join(out,id)});
const proof={id,kind:'published-replay',observedAt:result.generatedAt,url:run.liveURL,evaluatorRevision:result.evaluatorRevision,browser:result.environment.browser,summary:result.summary,checks:result.checks,actions:result.observations.actions,workflows:result.observations.workflows,unresolved:result.observations.unresolved||[],consoleErrors:result.consoleErrors};
results.push(proof);console.log(JSON.stringify({id,url:proof.url,...proof.summary}));
}}finally{await rm(file,{force:true});await writeFile(join(out,'results.json'),JSON.stringify(results,null,2)+'\n');}
if(results.length!==ids.length||results.some(r=>r.summary.passed!==12))process.exitCode=1;
