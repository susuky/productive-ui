import { readFile, writeFile, mkdir, cp, readdir, access } from 'node:fs/promises';
import { resolve, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const args=process.argv.slice(2),command=args[0];
const option=(name,fallback)=>{const i=args.indexOf('--'+name);return i<0?fallback:args[i+1]};
const publish=args.includes('--publish');
const usage='Usage:\n  node scripts/arena-run.mjs prepare --arm oil-ui --id oil-ui-queue-1 --cohort queue-2026-12\n  node scripts/arena-run.mjs evaluate --metadata .artifacts/arena/oil-ui-queue-1/run.json [--publish] [--publish-source]\n  node scripts/arena-run.mjs record --metadata PATH [--publish]\n\nprepare copies the public queue fixture. evaluate runs the current queue adapter.\nrecord preserves a generation-failed or dependency-unavailable attempt, without a product score.';
if(!command||args.includes('--help')){console.log(usage);process.exit(0)}
const registry=JSON.parse(await readFile(join(root,'arena/competitors.json'),'utf8'));
const readJSON=async p=>JSON.parse(await readFile(p,'utf8'));
const validId=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9._-]*$/i.test(id);
async function unused(path){try{await access(path)}catch(e){if(e.code==='ENOENT')return;throw e}throw new Error('Existing attempt: '+relative(root,path)+'. Use a new run ID to preserve the original.')}
function conditions(run){
 if(run.task!=='queue')throw new Error('The current adapter admits queue attempts. Add a task contract and evaluator before admitting another domain.');
 if(!validId(run.id))throw new Error('Supply a simple, unique run ID.');
 if(!registry.arms.some(a=>a.id===run.arm))throw new Error('Add the arm and its primary source to arena/competitors.json first.');
 const missing=['cohort','model','modelSettings','fixtureRevision'].filter(k=>!run[k]);
 if(!Array.isArray(run.tools)||!run.tools.length)missing.push('tools');
 if(!run.budget||!(run.budget.seconds>0)||typeof run.budget.enforced!=='boolean')missing.push('budget.seconds and budget.enforced');
 if(!['local','service-assisted'].includes(run.serviceMode))missing.push('serviceMode');
 if(!['public-practice','holdout'].includes(run.split))missing.push('split');
 if(run.arm!=='no-skill'&&!run.skillRevision)missing.push('skillRevision');
 if(missing.length)throw new Error('Record the actual run conditions: '+missing.join(', '));
 if(run.task==='queue'&&run.split!=='public-practice')throw new Error('The published queue task is public practice. Use a new task and evaluator for a holdout.');
 if(run.serviceMode==='service-assisted'&&(!Array.isArray(run.services)||!run.services.length))throw new Error('Name each required service and its availability in services.');
}
if(command==='prepare'){
 const id=option('id'),arm=registry.arms.find(a=>a.id===option('arm'));
 if(!validId(id)||!arm)throw new Error('Choose --arm from arena/competitors.json and supply a simple --id.');
 const cohort=option('cohort');if(!cohort)throw new Error('Supply --cohort for the shared experimental conditions.');
 const work=join(root,'.artifacts/arena',id);await unused(work);
 await mkdir(work,{recursive:true});await cp(join(root,'arena/tasks/queue'),join(work,'candidate'),{recursive:true});
 const run=await readJSON(join(root,'arena/run.example.json'));
 Object.assign(run,{id,arm:arm.id,cohort,status:'prepared',skillSource:arm.source,skillRevision:null,serviceMode:arm.serviceMode==='service-assisted'?'service-assisted':'local',services:arm.dependency?[{name:arm.dependency,status:'not-checked'}]:[],candidate:relative(root,join(work,'candidate'))});
 await writeFile(join(work,'run.json'),JSON.stringify(run,null,2)+'\n');
 console.log('Prepared '+relative(root,work)+'\nFill run.json with the actual conditions before generation.\nGive a fresh agent candidate/TASK.md, the isolated candidate directory and the selected skill.\n'+arm.setup+'\nEvaluate:\nnode scripts/arena-run.mjs evaluate --metadata '+relative(root,join(work,'run.json'))+'\nAdd --publish --publish-source when ready to publish all outcomes.');
}else if(command==='evaluate'||command==='record'){
 const path=option('metadata');if(!path)throw new Error('Supply --metadata PATH.');
 const run=await readJSON(resolve(root,path));conditions(run);
 const out=publish?join(root,'docs/arena'):join(root,'.artifacts/arena/evaluations',run.id);
 await unused(join(out,'runs',run.id+'.json'));
 if(command==='evaluate'){
  if(run.task!=='queue')throw new Error('This evaluator covers queue. Admit a new domain with its own task contract and evaluator.');
  if(!['completed','incomplete'].includes(run.status))throw new Error('Record status as completed or incomplete after generation. Use record for unavailable or failed generation.');
  const cli=['scripts/arena-evaluate-v08.mjs','--candidate',run.candidate,'--id',run.id,'--arm',run.arm,'--metadata',path];
  if(publish)cli.push('--publish');
  if(args.includes('--publish-source'))cli.push('--publish-source');
  const result=spawnSync(process.execPath,cli,{cwd:root,stdio:'inherit',env:{...process.env,ARENA_OUTPUT_DIR:out}});
  if(result.error)throw result.error;
  process.exitCode=result.status??1;
 }else{
  if(!['dependency-unavailable','generation-failed'].includes(run.status))throw new Error('record accepts dependency-unavailable or generation-failed.');
  if(!run.dependency&&!run.interruptions?.length)throw new Error('Record the observed failure or unavailable dependency.');
  const report={...run,formatVersion:1,kind:'unrendered-attempt',recordedAt:new Date().toISOString(),published:publish,summary:null,checks:[],screenshots:{},observations:{},visualVotes:[]};
  await mkdir(join(out,'runs'),{recursive:true});
  await writeFile(join(out,'runs',run.id+'.json'),JSON.stringify(report,null,2)+'\n');
  const reports=[];for(const f of await readdir(join(out,'runs'))){if(!f.endsWith('.json'))continue;const r=await readJSON(join(out,'runs',f));if(r.published)reports.push(r)}
  reports.sort((a,b)=>a.id.localeCompare(b.id));
  await writeFile(join(out,'data.js'),'window.ARENA_RESULTS = '+JSON.stringify(reports,null,2).replace(/<\/script/gi,'<\\/script')+';\n');
  console.log('Recorded '+relative(root,join(out,'runs',run.id+'.json'))+'; no task score assigned.');
 }
}else{throw new Error(usage)}
