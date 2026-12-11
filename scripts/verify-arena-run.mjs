import assert from 'node:assert/strict';
import { readFile, writeFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
const id='verify-arena-'+process.pid,work=resolve('.artifacts/arena',id),evaluations=resolve('.artifacts/arena/evaluations');
const call=(args)=>spawnSync(process.execPath,['scripts/arena-run.mjs',...args],{encoding:'utf8',timeout:120000});
const metadata=work+'/run.json';
try{
 let result=call(['prepare','--arm','oil-ui','--id',id,'--cohort','unpublished-cli-test']);
 assert.equal(result.status,0,result.stderr);
 let run=JSON.parse(await readFile(metadata,'utf8'));
 assert.equal(run.arm,'oil-ui');assert.equal(run.split,'public-practice');
 assert.ok((await readFile(work+'/candidate/TASK.md','utf8')).includes('queue'));
 result=call(['evaluate','--metadata',metadata]);
 assert.notEqual(result.status,0);assert.match(result.stderr,/actual run conditions/);
 Object.assign(run,{model:'test fixture; no model called',modelSettings:'test fixture',tools:['local file fixture'],fixtureRevision:'test fixture',skillRevision:'test fixture',status:'dependency-unavailable',serviceMode:'service-assisted',services:[{name:'test-only service',status:'unavailable'}],dependency:{outcome:'Test-only unavailable fixture; no external service invoked.'}});
 await writeFile(metadata,JSON.stringify(run));
 result=call(['record','--metadata',metadata]);assert.equal(result.status,0,result.stderr);
 const record=JSON.parse(await readFile(evaluations+'/'+id+'/runs/'+id+'.json','utf8'));
 assert.equal(record.summary,null);assert.equal(record.published,false);assert.equal(record.status,'dependency-unavailable');
 result=call(['record','--metadata',metadata]);assert.notEqual(result.status,0);assert.match(result.stderr,/Existing attempt/);
 run.id=id+'-eval';run.arm='no-skill';run.kind='fixture-baseline';run.status='completed';run.serviceMode='local';run.services=[];delete run.dependency;
 await writeFile(metadata,JSON.stringify(run));
 result=call(['evaluate','--metadata',metadata]);
 const observed=JSON.parse(await readFile(evaluations+'/'+run.id+'/runs/'+run.id+'.json','utf8'));
 assert.equal(observed.evaluatorRevision,'queue-v1.4.6');assert.equal(observed.summary.total,11);assert.ok(observed.summary.failed>0);assert.equal(result.status,1);assert.equal(observed.published,false);
 console.log('PASS prepare, actual-condition admission, unavailable-attempt recording, preserved attempt ID, and unpublished queue evaluation');
}finally{
 await rm(work,{recursive:true,force:true});
 await rm(evaluations+'/'+id,{recursive:true,force:true});
 await rm(evaluations+'/'+id+'-eval',{recursive:true,force:true});
}
