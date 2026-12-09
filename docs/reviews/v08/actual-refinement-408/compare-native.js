
C.equal=(await import('node:util')).isDeepStrictEqual;
const originalHeader=C.nativeOriginal.rows[0].value;
const expectedVersionId=C.sourcePlanDraft.versionId;
const firstKey=C.sourcePlanDraft.entries[0].key;
const expectedTargets=C.originalVersion.data.targets.map((target,index)=>index?target:{...target,weight:Number(C.sourcePlanDraft.fields['weight'+firstKey]),reps:Number(C.sourcePlanDraft.fields['reps'+firstKey])});
const expectedVersion={...C.originalVersion.data,version:2,targets:expectedTargets,note:C.savedPlanNote};
const expectedPlan={...C.originalPlan.data,name:C.sourcePlanDraft.fields.name,note:C.savedPlanNote,schedule:C.originalPlan.data.schedule.map(item=>item.status==='planned'?{...item,planVersionId:expectedVersionId}:item)};
const omitOwner=value=>Object.fromEntries(Object.entries(value).filter(([key])=>!['ownerId','userId','generation'].includes(key)));
C.compareComplete=(file,phase)=>{
 const doc=C.parseNative(file),rows=doc.rows.filter(r=>r.type==='record').map(r=>r.value),byId=new Map(rows.map(r=>[r.id,r])),header=doc.rows[0].value,saved=['saved','cold'].includes(phase);
 const missing=[],changes=[],unexpected=[];
 for(const original of C.originalRows){
  const actual=byId.get(original.id);
  if(!actual){missing.push(original.id);continue;}
  if(!C.equal(original.data,actual.data))changes.push({id:original.id,kind:original.kind,keys:[...new Set([...Object.keys(original.data),...Object.keys(actual.data)])].filter(key=>!C.equal(original.data[key],actual.data[key]))});
  const expected=saved&&original.id===C.planId?expectedPlan:original.data;
  if(!C.equal(expected,actual.data))unexpected.push({id:original.id,kind:original.kind,expected,actual:actual.data});
 }
 const originalIds=new Set(C.originalRows.map(r=>r.id)),added=rows.filter(r=>!originalIds.has(r.id));
 const addedMatches=saved?added.length===1&&added[0].id===expectedVersionId&&added[0].kind==='plan_versions'&&C.equal(added[0].data,expectedVersion):added.length===0;
 const plans=originalHeader.planDrafts.map(item=>{
  const actual=header.planDrafts.find(d=>d.value.sourceId===item.value.sourceId);
  if(saved&&item.value.sourceId===C.planId)return {sourceId:item.value.sourceId,savedDraftRemoved:!actual,match:!actual};
  const expected=phase==='baseline'&&item.value.sourceId===C.planId?{...item.value,fields:{...item.value.fields,note:C.planResults.baseline.redo.at(-1)}}:item.value;
  return {sourceId:item.value.sourceId,found:!!actual,match:!!actual&&C.equal(omitOwner(actual.value),omitOwner(expected)),fieldsMatch:!!actual&&C.equal(actual.value.fields,expected.fields),entriesMatch:!!actual&&C.equal(actual.value.entries,expected.entries),unitsMatch:!!actual&&C.equal(actual.value.units,expected.units),noteLength:actual?.value.fields.note?.length};
 });
 const notes=originalHeader.sessionNoteDrafts.map(item=>{const id=item.key.split(':').at(-1),actual=header.sessionNoteDrafts.find(d=>d.key.endsWith(':'+id));return {id,found:!!actual,match:!!actual&&C.equal(omitOwner(actual.value),omitOwner(item.value)),noteLength:actual?.value.note?.length}});
 const media=C.originalRows.filter(r=>r.kind==='media_assets').map(r=>({id:r.id,name:r.data.name,preserved:C.equal(r.data,byId.get(r.id)?.data)}));
 const blobs=C.nativeOriginal.chunks.filter(b=>!b.subarray(0,16).toString('utf8').startsWith('{"type":"header"'));
 const payloads=blobs.map(b=>({bytes:b.length,exactOriginalBytes:doc.chunks.some(next=>next.equals(b))}));
 const counts=C.nativeSummary(doc);
 const result={phase,file,bytes:doc.buffer.length,counts,allOriginalIdsRetained:missing.length===0,originalIdCount:C.originalRows.length,uniqueIds:new Set(rows.map(r=>r.id)).size,missing,changedOriginalRecords:changes,unexpectedRecordChanges:unexpected,addedRecords:added.map(r=>({id:r.id,kind:r.kind,version:r.data.version})),addedMatchesExpected:addedMatches,media,payloads,planDrafts:plans,sessionNoteDrafts:notes,trainingDraftsMatch:C.equal(header.trainingDrafts,originalHeader.trainingDrafts),expectedNewVersion:saved?expectedVersion:undefined};
 result.passed=missing.length===0&&unexpected.length===0&&addedMatches&&media.every(x=>x.preserved)&&payloads.every(x=>x.exactOriginalBytes)&&plans.every(x=>x.match)&&notes.every(x=>x.match)&&result.trainingDraftsMatch&&counts.records===(saved?366:365)&&counts.media===6&&counts.drafts.planDrafts===(saved?2:3)&&counts.drafts.sessionNoteDrafts===9;
 return result;
};
C.nativeComparisons=[C.compareComplete(C.beforeOutput,'before'),C.compareComplete(C.baselineOutput,'baseline'),C.compareComplete(C.afterSaveOutput,'saved'),C.compareComplete(C.coldOutput,'cold')];
C.save('raw/full-native-comparisons.json',C.nativeComparisons);
const patch=cp.spawnSync('git',['apply','--check','--directory=docs/reviews/v08/actual-refinement-404/candidate',path.join(C.docs,'source.patch')],{cwd:C.root,encoding:'utf8'});
C.save('raw/source-patch-check.json',{status:patch.status,stdout:patch.stdout,stderr:patch.stderr});
C.save('raw/candidate-viewer-outcomes.json',C.viewerOutcomes);
return {native:C.nativeComparisons.map(r=>({phase:r.phase,passed:r.passed,bytes:r.bytes,counts:r.counts,allOriginalIdsRetained:r.allOriginalIdsRetained,changed:r.changedOriginalRecords,unexpected:r.unexpectedRecordChanges.length,added:r.addedRecords,addedMatchesExpected:r.addedMatchesExpected,mediaPreserved:r.media.every(x=>x.preserved),payloads:r.payloads,planDrafts:r.planDrafts,sessionNotesMatch:r.sessionNoteDrafts.every(x=>x.match)})),patch:{status:patch.status,stdout:patch.stdout,stderr:patch.stderr},viewerOutcomes:C.viewerOutcomes.map(x=>({label:x.label,passed:x.passed})),originalHeaderKeys:Object.keys(originalHeader)};
