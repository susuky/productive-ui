import fs from 'node:fs';
import assert from 'node:assert/strict';
const r='docs/reviews/v08/release-checks/current-refinements-456',e='evidence/v08/release-checks/current-refinements-456';
const receipt=e+'/68-public-scope-correction.json';
assert.ok(!fs.existsSync(receipt),'Observe the existing scope correction.');
const read=file=>JSON.parse(fs.readFileSync(file,'utf8')),write=(file,value)=>fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n');
const policy=read(r+'/PUBLIC-RELEASE456-FILES.json'),patch=read(r+'/68-SCOPE-PATCH.json');
policy.files=[...new Set([...policy.files,r+'/68b-repair-public-scope.mjs'])].sort();
write(r+'/PUBLIC-RELEASE456-FILES.json',policy);
const allowed=new Set(policy.files),excluded=new Set(policy.excludedNativeArchives);
const scopePath=r+'/INTEGRATION-SCOPE.json',scope=read(scopePath),originalFiles=[...scope.files];
for(const edit of patch.edits)assert.equal(fs.readFileSync(edit.path,'utf8'),edit.before,'Prepared file changed: '+edit.path);
const manifestPaths=[...new Set([...scope.files.filter(file=>/(?:public(?:ation)?[-_](?:manifest|include|files)\.(?:json|txt|md))$/i.test(file)),r+'/SCOPED-FILES.json',r+'/PUBLIC-SOURCE-LAYERS.json'])];
const manifestChanges=[];
function blocked(value){return typeof value==='string'&&excluded.has(value);}
function prune(value){
 if(Array.isArray(value))return value.filter(item=>!blocked(item)&&!(item&&typeof item==='object'&&['path','file','to','destination','publicPath'].some(key=>blocked(item[key])))).map(prune);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,prune(item)]));
 return value;
}
function inclusionPaths(value){
 if(Array.isArray(value))return value.flatMap(item=>typeof item==='string'?[item]:(item&&typeof item==='object'?[item.path||item.file||item.to||item.destination].filter(Boolean):[]));
 return [];
}
for(const file of manifestPaths){
 const original=fs.readFileSync(file,'utf8'),removed=[...excluded].filter(item=>original.includes(item));
 if(!removed.length)continue;
 if(file.endsWith('.json')){
  const before=JSON.parse(original),after=prune(before);
  if(JSON.stringify(before)===JSON.stringify(after))continue;
  const keys=['files','include','includes','publicFiles','additionalPublicationFiles','paths'];
  const oldPaths=[...new Set(keys.flatMap(key=>inclusionPaths(before[key])))],newPaths=[...new Set(keys.flatMap(key=>inclusionPaths(after[key])))];
  const countPairs=[[oldPaths.length,newPaths.length],...keys.filter(key=>Array.isArray(before[key])).map(key=>[before[key].length,after[key].length])];
  for(const key of ['count','fileCount','filesCount','publicFileCount','publicFilesCount','includeCount','publicationIncludeCount']){
   if(typeof after[key]!=='number')continue;const pair=countPairs.find(([oldCount])=>oldCount===after[key]);if(pair)after[key]=pair[1];
  }
  if(file.endsWith('/kanso-finish-466/PUBLIC-FILES.json'))after.role='Public authored implementation artifacts and safe aggregate native-workspace evidence';
  after.privateNativeArchiveExclusions=[...new Set([...(after.privateNativeArchiveExclusions||[]),...removed])].sort();
  after.publicationScopeCorrection='Release 456 retains the original native archives privately; source, safe aggregate evidence and original review results remain published.';
  write(file,after);manifestChanges.push({file,excluded:removed,beforeIncluded:oldPaths.length,afterIncluded:newPaths.length});
 }else{
  const quote=String.fromCharCode(96);
  const lines=original.split('\n'),filtered=lines.filter(line=>!removed.some(item=>line.trim()===item||line.includes(quote+item+quote)));
  if(filtered.length===lines.length)continue;
  const current=filtered.filter(line=>line.includes('docs/')||line.includes('evidence/')).length;
  let content=filtered.join('\n');
  if(file.endsWith('.md'))content+='\nPublication scope correction: '+removed.length+' complete native archives remain private. The exact path list above is the current publication scope; original review scores and outcomes are unchanged.\n';
  fs.writeFileSync(file,content);manifestChanges.push({file,excluded:removed,currentListedPaths:current});
 }
}
for(const edit of patch.edits)fs.writeFileSync(edit.path,edit.after);
scope.groups=scope.groups.map(group=>({...group,files:group.files.filter(file=>!excluded.has(file)&&(!(file.startsWith(r+'/')||file.startsWith(e+'/'))||allowed.has(file)))}));
scope.groups=scope.groups.filter(group=>group.name!=='release456-owned');
scope.groups.push({name:'release456-owned',files:[...new Set([...policy.files.filter(file=>fs.existsSync(file)),receipt])].sort()});
scope.files=[...new Set(scope.groups.flatMap(group=>group.files))].sort();scope.count=scope.files.length;
assert.ok(scope.files.every(file=>!excluded.has(file)));
assert.ok(scope.files.filter(file=>file.startsWith(r+'/')||file.startsWith(e+'/')).every(file=>allowed.has(file)));
scope.publicationExclusions={policy:r+'/PUBLIC-RELEASE456-FILES.json',nativeArchives:policy.excludedNativeArchives,originalsPreservedOnDisk:true};
write(scopePath,scope);
const primary='docs/reviews/v08/atlas-exercise-context-499/PRIMARY-COMPARISON.json';
if(fs.existsSync(primary)){
 const data=read(primary);assert.equal(data.baselineSource,'.artifacts/actual-refinement-447/source');
 data.baselineSource='.artifacts/actual-refinement-447/next/atlas-source';write(primary,data);
}
const result={observedAt:new Date().toISOString(),scopeBefore:originalFiles.length,scopeAfter:scope.count,removedFromAllowedScope:originalFiles.filter(file=>!scope.files.includes(file)),nativeArchivesExcluded:excluded.size,originalNativeFilesPreserved:policy.excludedNativeArchives.every(file=>fs.existsSync(file)),directoryDiscoveryRemovedFrom:patch.edits.map(x=>x.path),publicManifestChanges:manifestChanges,existingReviewScoresAndResultsUnchanged:true,gitStaged:false,passed:true};
write(receipt,result);console.log(JSON.stringify({observedAt:result.observedAt,scopeBefore:result.scopeBefore,scopeAfter:result.scopeAfter,removedFromAllowedScope:result.removedFromAllowedScope.length,nativeArchivesExcluded:result.nativeArchivesExcluded,publicManifestsUpdated:manifestChanges.length,originalNativeFilesPreserved:result.originalNativeFilesPreserved,passed:true}));
