import { readFile, writeFile, mkdir, cp, rename, readdir, access } from 'node:fs/promises';
import { resolve, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const args=process.argv.slice(2),command=args[0];
const option=(name,fallback)=>{const i=args.indexOf('--'+name);return i<0?fallback:args[i+1]};
const publish=args.includes('--publish');
const usage=`Usage:
  node scripts/arena-run.mjs prepare [--task queue|checkin|handoff|seed-library|studio-ledger|audio-regions|observing-night|fossil-catalog|path-alternatives|seating-plan|night-rail|contrast-palette|court-score|bakery-pickup|trail-signs|dilution-desk|ceramic-shelves|markdown-workbench|heat-sheet|label-sheet|graph-notes|kitchen-batch|room-ledger|json-notes|curve-desk|checkin-desk|map-rounds|editor-versions|clearance-stack|meter-intervals|svg-palettes|sixth-heat-sheet|sixth-label-sheet|sixth-graph-notes|seventh-payment-match|seventh-sound-regions|seventh-image-compare|eighth-cue-desk|eighth-tool-loans|eighth-sql-workspaces|ninth-warp|ninth-translate|ninth-svg] --arm ARM [--condition no-skill|release|candidate|oil-ui] --id ID --cohort COHORT
  node scripts/arena-run.mjs evaluate --metadata .artifacts/arena/ID/run.json [--publish] [--publish-source]
  node scripts/arena-run.mjs record --metadata PATH [--publish]

prepare copies the task and its starting files. The default task is queue.
Use --condition for a frozen eighth- or ninth-study input. The release and candidate both use --arm productive-ui.
evaluate uses the task in run.json. record preserves an unavailable or failed attempt without a score.`;
if(!command||args.includes('--help')){console.log(usage);process.exit(0)}
const handoffSource='docs/arena/candidates/queue-v08-productive-ui-1/index.html';
const protocol=JSON.parse(await readFile(join(root,'arena/domain-protocol.json'),'utf8'));
const domainFixtures='domain-fixtures-2026-12-12';
const confirmation=JSON.parse(await readFile(join(root,'arena/confirmation/protocol.json'),'utf8'));
const confirmationFixtures='confirmation-fixtures-2026-12-12';
const confirmationRevisions={candidate:'2acf85339c8076d8aab00a7fafdab193e7073727','frontend-design':'c82f95bc9d46711013adb11f692bcd915f559ce0'};
const third=JSON.parse(await readFile(join(root,'arena/third-cohort/protocol.json'),'utf8'));
const fourth=JSON.parse(await readFile(join(root,'arena/fourth-cohort/protocol.json'),'utf8'));
const transfer=JSON.parse(await readFile(join(root,'arena/transfer-cohort/protocol.json'),'utf8'));
const secondTransfer=JSON.parse(await readFile(join(root,'arena/transfer-second/protocol.json'),'utf8'));
const thirdTransfer=JSON.parse(await readFile(join(root,'arena/transfer-third/protocol.json'),'utf8'));
const fourthTransfer=JSON.parse(await readFile(join(root,'arena/transfer-fourth/protocol.json'),'utf8'));
const matureExtension=JSON.parse(await readFile(join(root,'arena/mature-extension/protocol.json'),'utf8'));
const fifthTransfer=JSON.parse(await readFile(join(root,'arena/transfer-fifth/protocol.json'),'utf8'));
const sixthTransfer=JSON.parse(await readFile(join(root,'arena/transfer-sixth/protocol.json'),'utf8'));
const seventhTransfer=JSON.parse(await readFile(join(root,'arena/transfer-seventh/protocol.json'),'utf8'));
const eighthTransfer=JSON.parse(await readFile(join(root,'arena/transfer-eighth/protocol.json'),'utf8'));
const ninthTransfer=JSON.parse(await readFile(join(root,'arena/transfer-ninth/protocol.json'),'utf8'));
const domainRevisions={
 baseline:protocol.efficiency.baseline,
 candidate:'40d02faa06a3be230b028105420b062a2ef471ec',
 'frontend-design':'c82f95bc9d46711013adb11f692bcd915f559ce0',
 'no-skill':null
};
const tasks={
 ...Object.fromEntries(ninthTransfer.tasks.map(task=>['ninth-'+task,{fixtureRevision:'transfer-ninth-inputs-2026-12-14',transferNinth:true,studyTask:task}])),
 ...Object.fromEntries(eighthTransfer.tasks.map(task=>['eighth-'+task,{fixtureRevision:'transfer-eighth-inputs-2026-12-14',transferEighth:true,studyTask:task}])),
 ...Object.fromEntries(seventhTransfer.tasks.map(task=>['seventh-'+task,{fixtureRevision:'transfer-seventh-inputs-2026-12-14',transferSeventh:true,studyTask:task}])),
 ...Object.fromEntries(sixthTransfer.tasks.map(task=>['sixth-'+task,{fixtureRevision:'transfer-sixth-inputs-2026-12-13',transferSixth:true,studyTask:task}])),
 ...Object.fromEntries(fifthTransfer.tasks.map(task=>[task,{fixtureRevision:'transfer-fifth-inputs-2026-12-13',transferFifth:true}])),
 ...Object.fromEntries(matureExtension.tasks.map(task=>[task,{fixtureRevision:'mature-extension-inputs-2026-12-13',matureExtension:true}])),
 ...Object.fromEntries(fourthTransfer.tasks.map(task=>[task,{fixtureRevision:'transfer-fourth-inputs-2026-12-13',transferFourth:true}])),
 ...Object.fromEntries(thirdTransfer.tasks.map(task=>[task,{fixtureRevision:'transfer-third-inputs-2026-12-13',transferThird:true}])),
 ...Object.fromEntries(secondTransfer.tasks.map(task=>[task,{fixtureRevision:'transfer-second-inputs-2026-12-12',transferSecond:true}])),
 ...Object.fromEntries(transfer.tasks.map(task=>[task,{fixtureRevision:'transfer-fixtures-2026-12-12',transfer:true}])),
 ...Object.fromEntries(Object.keys(protocol.tasks).map(task=>[task,{fixtureRevision:domainFixtures,domain:true}])),
 ...Object.fromEntries(Object.keys(confirmation.tasks).map(task=>[task,{fixtureRevision:confirmationFixtures,confirmation:true}])),
 ...Object.fromEntries(Object.keys(third.tasks).map(task=>[task,{fixtureRevision:third.fixtureRevision,third:true}])),
 ...Object.fromEntries(Object.keys(fourth.tasks).map(task=>[task,{fixtureRevision:fourth.fixtureRevision,fourth:true}])),
 queue:{fixtureRevision:null},
 checkin:{fixtureRevision:'checkin-v1'},
 handoff:{fixtureRevision:'handoff-v1:9ad24df5e:'+handoffSource}
};
function taskFor(name){
 if(!Object.hasOwn(tasks,name))throw new Error('Choose a task from '+Object.keys(tasks).join(', ')+'.');
 return tasks[name];
}
const registry=JSON.parse(await readFile(join(root,'arena/competitors.json'),'utf8'));
const readJSON=async p=>JSON.parse(await readFile(p,'utf8'));
const validId=id=>typeof id==='string'&&/^[a-z0-9][a-z0-9._-]*$/i.test(id);
async function unused(path){try{await access(path)}catch(e){if(e.code==='ENOENT')return;throw e}throw new Error('Existing attempt: '+relative(root,path)+'. Use a new run ID to preserve the original.')}
function conditions(run){
 taskFor(run.task);
 if(option('task',run.task)!==run.task)throw new Error('--task must match the task in run.json.');
 if(!validId(run.id))throw new Error('Supply a simple, unique run ID.');
 if(!registry.arms.some(a=>a.id===run.arm))throw new Error('Add the arm and its primary source to arena/competitors.json first.');
 const missing=['cohort','model','modelSettings','fixtureRevision'].filter(k=>!run[k]);
 if(!Array.isArray(run.tools)||!run.tools.length)missing.push('tools');
 if(!run.budget||!(run.budget.seconds>0)||typeof run.budget.enforced!=='boolean')missing.push('budget.seconds and budget.enforced');
 if(!['local','service-assisted'].includes(run.serviceMode))missing.push('serviceMode');
 if(run.arm!=='no-skill'&&!run.skillRevision)missing.push('skillRevision');
 if(missing.length)throw new Error('Record the actual run conditions: '+missing.join(', '));
 // Only the original predeclared domain inputs qualify for this label. All CLI preparations are practice.
 const original=taskFor(run.task).domain&&run.split==='unfamiliar-at-first-generation'&&run.cohort===protocol.cohort&&
   run.fixtureRevision===domainFixtures&&run.model===protocol.model&&run.modelSettings===protocol.reasoning&&
   run.budget.seconds===protocol.budget.seconds&&run.budget.enforced===protocol.budget.enforced&&
   protocol.conditions.includes(run.condition)&&(run.skillRevision??null)===domainRevisions[run.condition]&&
   run.arm===(['baseline','candidate'].includes(run.condition)?'productive-ui':run.condition);
 const confirmationOriginal=taskFor(run.task).confirmation&&run.split==='unfamiliar-at-first-generation'&&run.cohort===confirmation.cohort&&
   run.fixtureRevision===confirmationFixtures&&run.model===confirmation.model&&run.modelSettings===confirmation.reasoning&&
   run.budget.seconds===confirmation.budget.seconds&&run.budget.enforced===confirmation.budget.enforced&&
   confirmation.conditions.includes(run.condition)&&run.skillRevision===confirmationRevisions[run.condition]&&
   run.arm===(run.condition==='candidate'?'productive-ui':run.condition);
 const thirdOriginal=taskFor(run.task).third&&run.split===third.split&&run.cohort===third.cohort&&
   run.fixtureRevision===third.fixtureRevision&&run.model===third.model&&run.modelSettings===third.reasoning&&
   run.budget.seconds===third.budget.seconds&&run.budget.enforced===third.budget.enforced&&run.serviceMode===third.runtime.serviceMode&&
   third.conditions.includes(run.condition)&&run.skillRevision===third.revisions[run.condition]&&
   run.arm===(run.condition==='candidate'?'productive-ui':run.condition);
 const fourthOriginal=taskFor(run.task).fourth&&run.split===fourth.split&&run.cohort===fourth.cohort&&
   run.fixtureRevision===fourth.fixtureRevision&&run.model===fourth.model&&run.modelSettings===fourth.reasoning&&
   run.budget.seconds===fourth.budget.seconds&&run.budget.enforced===fourth.budget.enforced&&run.serviceMode===fourth.runtime.serviceMode&&
   fourth.conditions.includes(run.condition)&&run.skillRevision===fourth.revisions[run.condition]&&
   run.arm===(run.condition==='candidate'?'productive-ui':run.condition);
 if(!original&&!confirmationOriginal&&!thirdOriginal&&!fourthOriginal&&run.split!=='public-practice')throw new Error('The published '+run.task+' task is public practice. Use a new task and evaluator for a holdout.');
 if(run.serviceMode==='service-assisted'&&(!Array.isArray(run.services)||!run.services.length))throw new Error('Name each required service and its availability in services.');
}
if(command==='prepare'){
 const task=option('task','queue'),fixture=taskFor(task);
 const id=option('id'),arm=registry.arms.find(a=>a.id===option('arm'));
 if(!validId(id)||!arm)throw new Error('Choose --arm from arena/competitors.json and supply a simple --id.');
 const cohort=option('cohort');if(!cohort)throw new Error('Supply --cohort for the shared experimental conditions.');
 const condition=option('condition');
 const frozenStudy=fixture.transferNinth?{name:'ninth',protocol:ninthTransfer}:fixture.transferEighth?{name:'eighth',protocol:eighthTransfer}:null;
 if(condition&&(!frozenStudy||!frozenStudy.protocol.conditions.includes(condition)||arm.id!==(['release','candidate'].includes(condition)?'productive-ui':condition)))throw new Error('Choose a frozen study condition matching the selected arm.');
 const work=join(root,'.artifacts/arena',id);await unused(work);
 const start=(fixture.transferNinth?'arena/transfer-ninth/inputs/':fixture.transferEighth?'arena/transfer-eighth/inputs/':fixture.transferSeventh?'arena/transfer-seventh/inputs/':fixture.transferSixth?'arena/transfer-sixth/inputs/':fixture.transferFifth?'arena/transfer-fifth/inputs/':fixture.matureExtension?'arena/mature-extension/inputs/':fixture.transferFourth?'arena/transfer-fourth/inputs/':fixture.transferThird?'arena/transfer-third/inputs/':fixture.transferSecond?'arena/transfer-second/inputs/':fixture.transfer?'arena/transfer-cohort/':fixture.fourth?'arena/fourth-cohort/':fixture.third?'arena/third-cohort/':fixture.confirmation?'arena/confirmation/':'arena/tasks/')+(fixture.studyTask||task),candidate=join(work,'candidate');
 await mkdir(work,{recursive:true});await cp(join(root,start),candidate,{recursive:true}); 
 if(fixture.transferNinth){
  if(fixture.studyTask==='warp')await mkdir(join(candidate,'site'));
  else await cp(join(candidate,'inputs',...(fixture.studyTask==='svg'?['asciiflow-original-site']:[])),join(candidate,'site'),{recursive:true});
  if(fixture.studyTask==='svg'){
   await mkdir(join(candidate,'inputs/asciiflow-deps'),{recursive:true});
   await cp(join(root,'arena/transfer-ninth/publication/public-rebuild/package.json'),join(candidate,'inputs/asciiflow-deps/package.json'));
   await cp(join(root,'arena/transfer-ninth/publication/public-rebuild/README.md'),join(candidate,'inputs/REBUILD.md'));
  }
 }

 if(fixture.transferFifth){
  if(task==='meter-intervals')await cp(join(candidate,'baseline'),join(candidate,'site'),{recursive:true});
  else if(task==='clearance-stack')await mkdir(join(candidate,'site'));
 }
 if(fixture.matureExtension){
  await mkdir(join(candidate,'input'));
  await rename(join(candidate,'app'),join(candidate,'input/app'));
  await cp(join(candidate,'input/app'),join(candidate,'site'),{recursive:true});
 }
 if(task==='handoff')await cp(join(root,handoffSource),join(candidate,'index.html'));
 const run=await readJSON(join(root,'arena/run.example.json'));
 Object.assign(run,{id,task,prompt:start+'/TASK.md',fixtureRevision:fixture.fixtureRevision,arm:arm.id,cohort,status:'prepared',skillSource:arm.source,skillRevision:null,serviceMode:arm.serviceMode==='service-assisted'?'service-assisted':'local',services:arm.dependency?[{name:arm.dependency,status:'not-checked'}]:[],candidate:relative(root,candidate)});
 let setup=arm.setup;
 if(condition){
  run.condition=condition;
  if(arm.id!=='no-skill'){
   const guide='arena/transfer-'+frozenStudy.name+'/guides/'+condition;
   await cp(join(root,guide),join(work,'guide'),{recursive:true});
   run.skillSource='https://github.com/susuky/productive-ui/blob/main/'+guide+'/GUIDE.md';
   run.skillRevision=condition==='oil-ui'?frozenStudy.protocol.competitor.revision:frozenStudy.protocol[condition];
   setup='Use '+relative(root,work)+'/guide/GUIDE.md and its complete guide directory.';
  }
 }
 if(fixture.transfer||fixture.transferSecond||fixture.transferThird||fixture.transferFourth||fixture.matureExtension||fixture.transferFifth||fixture.transferSixth||fixture.transferSeventh||fixture.transferEighth||fixture.transferNinth){
  run.budget={seconds:(fixture.transferThird||fixture.transferFourth||fixture.matureExtension||fixture.transferFifth||fixture.transferSixth||fixture.transferSeventh||fixture.transferEighth||fixture.transferNinth)?900:600,enforced:false,tokens:null};
  run.generation.totalTokens=null;
  run.entry=fixture.transferNinth?'site/index.html':fixture.transferEighth?(fixture.studyTask==='cue-desk'?'index.html':'product/index.html'):fixture.transferSeventh?(fixture.studyTask==='payment-match'?'index.html':'product/index.html'):fixture.transferSixth?(fixture.studyTask==='heat-sheet'?'index.html':'product/index.html'):fixture.transferFifth?(task==='svg-palettes'?'app/dist/editor/index.html':'site/index.html'):fixture.matureExtension?'site/index.html':fixture.transferFourth&&['checkin-desk','map-rounds'].includes(task)?'app/index.html':task==='markdown-workbench'?'upstream/index.html':task==='graph-notes'?'product/index.html':'index.html';
 }else if(fixture.third||fixture.fourth){
  const selected=fixture.fourth?fourth:third;
  run.budget={...selected.budget};
  run.generation.totalTokens=null;
  run.timing={clockOrigin:null,startedAt:null,finishedAt:null,builderObservedWorkingSeconds:null,method:null,assistance:null,interruptions:null};
  run.entry=selected.runtime.entry[task];
 }else if(fixture.domain||fixture.confirmation){
  run.budget={...(fixture.confirmation?confirmation:protocol).budget};
  run.generation.totalTokens=null;
  run.entry=task==='audio-regions'?'upstream/src/index.html':task==='path-alternatives'?'upstream/dist/svg-path-editor/browser/index.html':'index.html';
 }
 if(fixture.transferNinth&&fixture.studyTask==='svg')setup+='\nRestore the original build dependencies using '+relative(root,join(candidate,'inputs/REBUILD.md'))+'.';
 await writeFile(join(work,'run.json'),JSON.stringify(run,null,2)+'\n');
 console.log('Prepared '+relative(root,work)+'\nFill run.json with the actual conditions before generation.\nGive a fresh agent candidate/TASK.md, the isolated candidate directory and the selected skill.\n'+setup+'\nEvaluate:\nnode scripts/arena-run.mjs evaluate --metadata '+relative(root,join(work,'run.json'))+(fixture.transferNinth?'\nFollow arena/transfer-ninth/judging/'+fixture.studyTask+'/REVIEW.md for independent browser judgments, twelve core checks and all three viewports.':fixture.transferEighth?'\nFollow arena/transfer-eighth/judging/'+fixture.studyTask+'/REVIEW.md for independent browser judgments, twelve core checks and designated viewport observations.':fixture.transferSeventh?'\nFollow arena/transfer-seventh/judging/'+fixture.studyTask+'/REVIEW.md for independent browser judgments, twelve core checks, and their designated viewport observations.':fixture.transferSixth?'\nFollow arena/transfer-sixth/judging/'+fixture.studyTask+'/REVIEW.md for independent browser judgments and the twelve fixed core checks.':fixture.transferFifth?'\nFollow arena/transfer-fifth/judging/'+task+'/REVIEW.md for independent browser judgments and all twelve fixed checks.':fixture.matureExtension?'\nFollow arena/mature-extension/judging/'+task+'/REVIEW.md for independent browser judgments and functional checks.':fixture.transferFourth?'\nFollow arena/transfer-fourth/judging/'+task+'/REVIEW.md for independent browser judgments and functional checks.':fixture.transferThird?'\nFollow arena/transfer-third/judging/'+task+'/REVIEW.md for independent browser judgments and functional checks.':fixture.transferSecond?'\nFollow arena/transfer-second/judging/'+task+'/REVIEW.md for independent browser judgments and functional checks.':fixture.transfer?'\nFollow arena/transfer-cohort/REVIEW.md for independent browser judgments and functional checks.':'\nAdd --publish --publish-source when ready to publish all outcomes.'));
}else if(command==='evaluate'||command==='record'){
 const path=option('metadata');if(!path)throw new Error('Supply --metadata PATH.');
 const run=await readJSON(resolve(root,path));conditions(run);
 const out=publish?join(root,'docs/arena'):join(root,'.artifacts/arena/evaluations',run.id);
 await unused(join(out,'runs',run.id+'.json'));
 let report;
 if(command==='evaluate'){
  if(taskFor(run.task).transferNinth){
   console.log('Use arena/transfer-ninth/judging/'+taskFor(run.task).studyTask+'/REVIEW.md with the first delivery. Replay published submissions with arena/transfer-ninth/prepare-replay.py. No score was created.');
   process.exit(0);
  }
  if(taskFor(run.task).transferEighth){
   console.log('Use arena/transfer-eighth/judging/'+taskFor(run.task).studyTask+'/REVIEW.md with the first delivery. Replay published submissions with arena/transfer-eighth/prepare-replay.py. No score was created.');
   process.exit(0);
  }
  if(taskFor(run.task).transferSeventh){
   console.log('Use arena/transfer-seventh/judging/'+taskFor(run.task).studyTask+'/REVIEW.md with the first delivery. Replay published submissions with arena/transfer-seventh/prepare-replay.py. No score was created.');
   process.exit(0);
  }
  if(taskFor(run.task).transferSixth){
   console.log('Use arena/transfer-sixth/judging/'+taskFor(run.task).studyTask+'/REVIEW.md with the first delivery. Replay published submissions with arena/transfer-sixth/prepare-replay.py. No score was created.');
   process.exit(0);
  }
  if(taskFor(run.task).transferFifth){
   console.log('Use arena/transfer-fifth/judging/'+run.task+'/REVIEW.md with the first delivery. Replay the published submissions with arena/transfer-fifth/prepare-replay.py. No score was created.');
   process.exit(0);
  }
  if(taskFor(run.task).matureExtension){
   console.log('Use arena/mature-extension/judging/'+run.task+'/REVIEW.md with the first delivery. Replay the published submissions with arena/mature-extension/prepare-replay.py. No score was created.');
   process.exit(0);
  }
  if(taskFor(run.task).transferFourth){
   console.log('Use arena/transfer-fourth/judging/'+run.task+'/REVIEW.md with the first delivery. Replay the published submissions with arena/transfer-fourth/prepare-replay.py. No score was created.');
   process.exit(0);
  }
  if(taskFor(run.task).transferThird){
   console.log('Use arena/transfer-third/judging/'+run.task+'/REVIEW.md with the first delivery. Replay the published submissions with arena/transfer-third/prepare-replay.py. No score was created.');
   process.exit(0);
  }
  if(taskFor(run.task).transferSecond){
   console.log('Use arena/transfer-second/judging/'+run.task+'/REVIEW.md with the first delivery. Replay the published submissions with arena/transfer-second/prepare-replay.py. No score was created.');
   process.exit(0);
  }
  if(taskFor(run.task).transfer){
   console.log('Transfer tasks use an independent browser review. Follow arena/transfer-cohort/REVIEW.md with the prepared task and its saved first delivery. To replay the published first submissions, use arena/transfer-cohort/prepare-replay.py. No score was created.');
   process.exit(0);
  }
  if(!['completed','incomplete'].includes(run.status))throw new Error('Record status as completed or incomplete after generation. Use record for unavailable or failed generation.');
  const fixture=taskFor(run.task);
  if(fixture.domain||fixture.confirmation||fixture.third||fixture.fourth){
   const {evaluateDomain}=await import(fixture.fourth?'./arena-evaluate-fourth.mjs':fixture.third?'./arena-evaluate-third.mjs':fixture.confirmation?'./arena-evaluate-confirmation.mjs':'./arena-evaluate-domains.mjs');
   report=await evaluateDomain(run,{root,out,published:publish,publishSource:args.includes('--publish-source')});
   process.exitCode=report.summary.failed?1:report.summary.unassessed?2:0;
  }else{
   const cli=['scripts/arena-evaluate-v08.mjs','--candidate',run.candidate,'--id',run.id,'--arm',run.arm,'--metadata',path];
   if(publish)cli.push('--publish');
   if(args.includes('--publish-source'))cli.push('--publish-source');
   const result=spawnSync(process.execPath,cli,{cwd:root,stdio:'inherit',env:{...process.env,ARENA_OUTPUT_DIR:out}});
   if(result.error)throw result.error;
   process.exitCode=result.status??1;
  }
 }else{
  if(!['dependency-unavailable','generation-failed'].includes(run.status))throw new Error('record accepts dependency-unavailable or generation-failed.');
  if(!run.dependency&&!run.interruptions?.length)throw new Error('Record the observed failure or unavailable dependency.');
  report={...run,formatVersion:1,kind:'unrendered-attempt',recordedAt:new Date().toISOString(),published:publish,summary:null,checks:[],screenshots:{},observations:{},visualVotes:[]};
 }
 if(report){
  await mkdir(join(out,'runs'),{recursive:true});
  await writeFile(join(out,'runs',run.id+'.json'),JSON.stringify(report,null,2)+'\n');
  const reports=[];for(const f of await readdir(join(out,'runs'))){if(!f.endsWith('.json'))continue;const r=await readJSON(join(out,'runs',f));if(r.published)reports.push(r)}
  reports.sort((a,b)=>a.id.localeCompare(b.id));
  await writeFile(join(out,'data.js'),'window.ARENA_RESULTS = '+JSON.stringify(reports,null,2).replace(/<\/script/gi,'<\\/script')+';\n');
  if(report.summary)console.log(JSON.stringify({id:run.id,...report.summary,report:relative(root,join(out,'runs',run.id+'.json'))}));
  else console.log('Recorded '+relative(root,join(out,'runs',run.id+'.json'))+'; no task score assigned.');
 }
}else{throw new Error(usage)}
