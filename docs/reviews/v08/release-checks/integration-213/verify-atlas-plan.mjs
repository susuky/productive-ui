import fs from 'node:fs';
import assert from 'node:assert/strict';
import { withBlockSnapshots } from '/home/nvidia/ping/productive-ui/.artifacts/release-integration-213/atlas-source-qualified/packages/domain/exercise-performance.ts';
import { preparePlanApplication } from '/home/nvidia/ping/productive-ui/.artifacts/release-integration-213/atlas-source-qualified/apps/web/src/lib/plan-application.ts';
const root='/home/nvidia/ping/productive-ui/evidence/v08/release-checks/integration-213/atlas-native-final/native/';
const frames=JSON.parse(fs.readFileSync(root+'plan-created-frames.json','utf8'));
const rows=frames.filter(f=>f.type==='record').map(f=>f.value);
const session=rows.find(r=>r.id==='0e2f0a35-3e22-4173-b082-3f56636dab37');
const version=rows.find(r=>r.id===session.data.planVersionId);
const plan=rows.find(r=>r.id===version.data.planId);
const blocks=rows.filter(r=>r.kind==='blocks'&&r.data.sessionId===session.id).sort((a,b)=>a.data.position-b.data.position);
const sets=rows.filter(r=>r.kind==='sets'&&r.data.sessionId===session.id);
const overrides=Object.fromEntries(['name','nameMode','timezone','startAt','trainingBlockId','intent','durationSeconds'].filter(k=>session.data[k]!==undefined).map(k=>[k,session.data[k]]));
const batch=preparePlanApplication(plan,version,session.userId,session.data.date,overrides,{
 sessionId:session.id,
 blockId:i=>blocks[i].id,
 setId:(b,s)=>sets.find(r=>r.data.blockId===blocks[b].id&&r.data.position===s).id
});
const comparisons=batch.operations.map(op=>({expected:op.kind==='blocks'?{...op,data:withBlockSnapshots(op.data,rows.find(r=>r.id===op.data.exerciseId)?.data)}:op,actual:rows.find(r=>r.id===op.id)}));
fs.writeFileSync(root+'plan-application-complete.json',JSON.stringify({plan,version,session,blocks,sets,comparisons},null,2));
for(const {expected,actual} of comparisons) {
 assert.equal(actual.kind,expected.kind);
 assert.deepEqual(actual.data,expected.data,expected.kind+' '+expected.id);
}
assert.equal(blocks.length,version.data.targets.length);
assert.equal(sets.length,version.data.targets.reduce((n,t)=>n+t.setCount,0));
assert.ok(sets.every(s=>s.data.status==='planned'));
console.log(JSON.stringify({passed:true,sessionId:session.id,blocks:blocks.map(b=>({id:b.id,name:b.data.nameSnapshot,position:b.data.position})),sets:sets.length,allPlanned:true,allOperationObjectsExact:true},null,2));
