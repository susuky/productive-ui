
C.deepEqual=(await import('node:util')).isDeepStrictEqual;
C.compareNative=(filename,expectedNote,expectedPlanNote)=>{
 const document=C.parseNative(filename),rows=document.rows.filter(row=>row.type==='record').map(row=>row.value),byId=new Map(rows.map(row=>[row.id,row]));
 const absent=[],changed=[],unexpected=[];
 for(const original of C.originalRows){
  const actual=byId.get(original.id);
  if(!actual){absent.push(original.id);continue;}
  if(!C.deepEqual(original.data,actual.data))changed.push({id:original.id,kind:original.kind,keys:[...new Set([...Object.keys(original.data),...Object.keys(actual.data)])].filter(key=>!C.deepEqual(original.data[key],actual.data[key]))});
  const expected=original.id===C.noteSession?{...original.data,note:expectedNote}:original.data;
  if(!C.deepEqual(expected,actual.data))unexpected.push({id:original.id,kind:original.kind,expected,actual:actual.data});
 }
 const originalHeader=C.nativeOriginal.rows[0].value,header=document.rows[0].value;
 const planDrafts=originalHeader.planDrafts.map(item=>{
  const actual=header.planDrafts.find(next=>next.value.sourceId===item.value.sourceId);
  const expectedFields=item.value.sourceId===C.continuedPlanId?{...item.value.fields,note:expectedPlanNote}:item.value.fields;
  return {sourceId:item.value.sourceId,found:!!actual,fieldsMatch:!!actual&&C.deepEqual(expectedFields,actual.value.fields),entriesMatch:!!actual&&C.deepEqual(item.value.entries,actual.value.entries),unitsMatch:!!actual&&C.deepEqual(item.value.units,actual.value.units),noteLength:actual?.value.fields?.note?.length};
 });
 const sessionDrafts=originalHeader.sessionNoteDrafts.map(item=>{
  const id=item.key.split(':').at(-1),actual=header.sessionNoteDrafts.find(next=>next.key.endsWith(':'+id));
  return {id,found:!!actual,noteMatch:!!actual&&item.value.note===actual.value.note};
 });
 const blobs=C.nativeOriginal.chunks.filter(chunk=>!chunk.subarray(0,16).toString('utf8').startsWith('{"type":"header"'));
 const mediaRows=C.originalRows.filter(row=>row.kind==='media_assets');
 return {file:filename,counts:C.nativeSummary(document),allOriginalIdsRetained:absent.length===0,originalIdCount:C.originalRows.length,absent,changed,unexpectedRecordChanges:unexpected,allRecordDataMatchesExpected:unexpected.length===0,mediaEntries:mediaRows.map(row=>({id:row.id,name:row.data.name,preserved:C.deepEqual(row.data,byId.get(row.id)?.data)})),originalDistinctPayloads:blobs.length,payloads:blobs.map(blob=>({bytes:blob.length,exactOriginalBytes:document.chunks.some(next=>next.equals(blob))})),planDrafts,sessionDrafts};
};
C.comparisons=[
 C.compareNative(C.preColdOutput,C.savedNote,C.continuedPlanNote),
 C.compareNative(C.coldOutput,C.savedNote,C.coldPlanNote),
 ...C.recipientResults.map(result=>C.compareNative(result.exported.output,result.noteAfter,result.planAfter))
];
C.save('raw/full-native-comparisons.json',C.comparisons);
return C.comparisons.map(item=>({file:item.file,counts:item.counts,allOriginalIdsRetained:item.allOriginalIdsRetained,changed:item.changed,unexpectedRecordChanges:item.unexpectedRecordChanges.length,mediaEntriesPreserved:item.mediaEntries.every(v=>v.preserved),payloads:item.payloads,planDrafts:item.planDrafts,sessionDraftsAllMatch:item.sessionDrafts.every(v=>v.found&&v.noteMatch)}));
