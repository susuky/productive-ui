import {readFile,writeFile,readdir,mkdir,cp,rm} from 'node:fs/promises';
import {resolve,join,relative} from 'node:path';
import {evaluateDomain} from '../../scripts/arena-evaluate-fourth.mjs';

const [siteArg,outArg,...selected]=process.argv.slice(2);
if(!siteArg||!outArg)throw new Error('Usage: node evidence/arena-publication/replay-fourth-published.mjs STAGED_SITE OUTPUT [ORIGINAL_ID ...]');
const root=resolve('.'),site=resolve(siteArg),out=resolve(outArg);
await mkdir(out,{recursive:true});
const originals=[];
for(const file of await readdir('docs/arena/runs')){
 if(!file.endsWith('.json'))continue;
 const run=JSON.parse(await readFile(join('docs/arena/runs',file),'utf8'));
 if(run.cohort==='unfamiliar-domain-fourth-2026-12-12'&&!run.replayOf&&(!selected.length||selected.includes(run.id)))originals.push(run);
}
originals.sort((a,b)=>a.id.localeCompare(b.id));
const results=[];
for(const original of originals){
 const id=original.id+'-published-stage',working=join(out,id),target=join(working,'report.json');
 try{await readFile(target);throw new Error('Existing publication observation: '+target)}catch(e){if(e.code!=='ENOENT')throw e}
 await mkdir(working,{recursive:true});
 const prefix='arena:'+original.id+':';
 let starterDirectory=null;
 if(original.task==='bakery-pickup'){
  starterDirectory=join(working,'starter');
  await cp('arena/fourth-cohort/bakery-pickup',starterDirectory,{recursive:true});
  const script=join(starterDirectory,'app.js');
  const content=await readFile(script,'utf8');
  await writeFile(script,content.replace(/\b(?:local|session)Storage\.(?:getItem|setItem|removeItem)\s*\(/g,match=>match+JSON.stringify(prefix)+' + '));
 }
 const run={...original,id,kind:'development-validation',cohort:'fourth-published-validation-2026-12-12',
  candidate:relative(root,join(site,'arena/candidates',original.id)),publicationOf:original.id,
  generation:{seconds:null,inputTokens:null,outputTokens:null,totalTokens:null,costUSD:null}};
 for(const key of ['source','sourceFiles','publication','visualVotes','timing','summary','checks','screenshots','activeScreenshots','observations','consoleErrors'])delete run[key];
 const report=await evaluateDomain(run,{root,out:working,published:false,publishSource:false,starterDirectory});
 const passed=report.summary.passed===report.summary.total&&!report.consoleErrors.length&&!report.observations.infrastructure.length;
 report.publicationValidation={stage:relative(root,site),storagePrefix:prefix,passed,
  method:'Run the frozen semantic checks on actual Pages build output. Use a real CR-102 collection in the original bakery starter with the same published storage namespace before opening its upgraded submission.',
  capturePolicy:passed?'Duplicate passing stage screenshots removed; actual downloads and full observations retained.':'Keep all failed-stage artifacts.'};
 if(passed){await rm(join(working,'images'),{recursive:true,force:true});report.screenshots={};report.activeScreenshots={};}
 if(starterDirectory)await rm(starterDirectory,{recursive:true,force:true});
 await writeFile(target,JSON.stringify(report,null,2)+'\n');
 const record={original:original.id,report:relative(out,target),passed,summary:report.summary,evaluatorRevision:report.evaluatorRevision,browser:report.environment.browser};
 results.push(record);
 await writeFile(join(out,'summary.json'),JSON.stringify({kind:'development-validation',stage:relative(root,site),evaluations:results},null,2)+'\n');
 console.log(JSON.stringify(record));
}
process.exitCode=results.every(r=>r.passed)?0:1;
