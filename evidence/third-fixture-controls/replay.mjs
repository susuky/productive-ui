import {evaluateDomain} from '../../scripts/arena-evaluate-third.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const root=process.cwd(),base=root+'/.artifacts/third-fixture-controls/';
await mkdir(base,{recursive:true});
const scope='arena/third-cohort/';
const proto=JSON.parse(await readFile(scope+'protocol.json','utf8'));
for(const task of ['night-rail','contrast-palette']){
  const run={task,id:'starter-'+task+'-retained-replay',replayOf:'starter-'+task,candidate:scope+task};
  const report=await evaluateDomain(run,{root,out:base+'starter-checks'});
  await writeFile(base+task+'-starter.json',JSON.stringify(report,null,2));
  console.log(task,report.summary,report.observations.infrastructure,report.consoleErrors);
  console.log(report.checks.filter(c=>!c.detail?.startsWith('Stopped')).map(c=>[c.key,c.status,c.detail?.slice(0,195)]));
  console.log('screens',Object.keys(report.screenshots),Object.keys(report.activeScreenshots));
}
