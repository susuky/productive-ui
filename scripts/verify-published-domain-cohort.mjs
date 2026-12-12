import {readFile,writeFile,readdir,mkdir,rm} from 'node:fs/promises';
import {resolve,join,relative} from 'node:path';
import {evaluateDomain} from './arena-evaluate-domains.mjs';

const [siteArg,outArg,...selected]=process.argv.slice(2);
if(!siteArg||!outArg)throw new Error('Usage: node scripts/verify-published-domain-cohort.mjs STAGED_SITE OUTPUT [ORIGINAL_ID ...]');
const root=resolve('.'),site=resolve(siteArg),out=resolve(outArg);
await mkdir(out,{recursive:true});
const results=[];
const runs=[];
for(const file of await readdir('docs/arena/runs')){
 if(!file.endsWith('.json'))continue;
 const run=JSON.parse(await readFile(join('docs/arena/runs',file),'utf8'));
 if(run.cohort==='unfamiliar-domains-2026-12-12'&&!run.replayOf&&(!selected.length||selected.includes(run.id)))runs.push(run);
}
runs.sort((a,b)=>a.id.localeCompare(b.id));
for(const original of runs){
 const id=original.id+'-published-stage', target=join(out,id+'.json');
 try{await readFile(target);throw new Error('Existing publication observation: '+target)}catch(e){if(e.code!=='ENOENT')throw e}
 const working=join(out,id);
 const run={...original,id,kind:'development-validation',cohort:'published-domain-validation-2026-12-12',
  candidate:relative(root,join(site,'arena/candidates',original.id)),publicationOf:original.id,
  generation:{seconds:null,inputTokens:null,outputTokens:null,totalTokens:null,costUSD:null}};
 for(const key of ['source','sourceFiles','publication','visualVotes','timing','summary','checks','screenshots','activeScreenshots','observations','consoleErrors'])delete run[key];
 const report=await evaluateDomain(run,{root,out:working,published:false,publishSource:false,storagePrefix:'arena:'+original.id+':'});
 const passed=report.summary.passed===report.summary.total&&!report.consoleErrors.length&&!report.observations.infrastructure.length;
 const record={original:original.id,kind:'development-validation',generatedAt:report.generatedAt,evaluatorRevision:report.evaluatorRevision,
  stage:relative(root,site),storagePrefix:'arena:'+original.id+':',passed,summary:report.summary,
  checks:report.checks,consoleErrors:report.consoleErrors,infrastructure:report.observations.infrastructure,
  actions:report.observations.actions,observedStorage:report.observations.saved||null,observedEdit:report.observations.edit||null,
  retainedArtifacts:passed?null:relative(out,working)};
 await writeFile(target,JSON.stringify(record,null,2)+'\n');
 if(passed)await rm(working,{recursive:true,force:true});
 else await writeFile(join(working,'report.json'),JSON.stringify(report,null,2)+'\n');
 results.push(record);
 console.log(JSON.stringify({id:original.id,ok:passed,...report.summary,errors:report.consoleErrors.length}));
 await writeFile(join(out,'summary.json'),JSON.stringify({kind:'development-validation',method:'Run the frozen semantic checks against actual Pages build output, using its published storage namespace. No generation, candidate edit or new comparison vote. Keep all failed-stage artifacts; remove redundant passing screenshots and exports.',stage:relative(root,site),evaluations:results},null,2)+'\n');
}
process.exitCode=results.every(r=>r.passed)?0:1;
