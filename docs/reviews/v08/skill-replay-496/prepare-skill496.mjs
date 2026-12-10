import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

const r='docs/reviews/v08/skill-replay-496',e='evidence/v08/skill-replay-496';
const release='docs/reviews/v08/release-checks/current-refinements-456';
const args=process.argv.slice(2),ship=args.includes('--ship'),positional=args.filter(arg=>arg!=='--ship');
assert.ok(positional.length<=1);
const pkg=JSON.parse(fs.readFileSync(r+'/PACKAGE-INPUT.json','utf8'));
const patch=JSON.parse(fs.readFileSync(r+'/PREPARED.json','utf8'));
const destination=positional[0]||pkg.candidateSource;
const materializing=path.resolve(destination)===path.resolve(pkg.candidateSource);
assert.ok(!ship||materializing);
if(materializing)assert.ok(fs.statSync(destination).isDirectory());
else assert.ok(!fs.existsSync(destination),'Use a new destination.');
const sourceReceipt=e+'/SOURCE-CHECK.json',shippingReceipt=e+'/SHIPPING.json';
if(materializing)assert.ok(!fs.existsSync(sourceReceipt),'Observe the existing source receipt before repeating finalization.');
if(ship)assert.ok(!fs.existsSync(shippingReceipt));
assert.equal(pkg.candidate,496);assert.equal(pkg.baselineCandidate,494);
assert.equal(pkg.copyFiles.length,68);assert.equal(pkg.candidateBytes,799148);
const replay=JSON.parse(fs.readFileSync(e+'/ACTUAL-REPLAY.json','utf8'));
const actualReplay=replay.results.find(item=>item.candidate===496);
assert.equal(replay.passed,true);assert.equal(actualReplay.verification.status,'verified');
assert.equal(actualReplay.verification.offline,true);assert.equal(actualReplay.verification.differences.length,0);
assert.equal(actualReplay.verification.geometryPrecisionCssPixels,0.001);
const expected=new Map();let baselineBytes=0;
for(const item of pkg.copyFiles){
 assert.equal(item.source,pkg.baselineSource+'/'+item.relativePath);
 const stat=fs.statSync(item.source);assert.ok(stat.isFile());assert.equal(stat.size,item.beforeBytes);
 let bytes=fs.readFileSync(item.source);baselineBytes+=bytes.length;
 if(item.relativePath===pkg.changedPath){
  let text=bytes.toString('utf8');
  for(const replacement of patch.files[0].replacements){
   assert.equal(text.split(replacement.before).length-1,replacement.count);
   text=text.replace(replacement.before,replacement.after);
  }
  assert.ok(text.includes('const geometryPrecisionCssPixels = 0.001;'));
  assert.ok(text.includes('fullPage:false'));
  bytes=Buffer.from(text);
 }
 assert.equal(bytes.length,item.afterBytes);expected.set(item.relativePath,{bytes,mode:stat.mode&0o777});
}
assert.equal(baselineBytes,798720);
const disk=fs.statfsSync('.');assert.ok(100*(disk.blocks-disk.bfree)/disk.blocks<80);
const inputPath=release+'/FINAL-SKILL496-INPUT.json',scopePath=release+'/INTEGRATION-SCOPE.json',ledgerPath=release+'/REVIEW-LEDGER.json';
let input,scope,ledger,originalEntries;
if(materializing){input=JSON.parse(fs.readFileSync(inputPath,'utf8'));assert.equal(input.candidate,496);assert.equal(input.shippingChanged,false);}
if(ship){
 scope=JSON.parse(fs.readFileSync(scopePath,'utf8'));ledger=JSON.parse(fs.readFileSync(ledgerPath,'utf8'));originalEntries=structuredClone(ledger.entries);
 assert.ok(!ledger.entries.some(item=>item.review==='skill-replay-496'));
 const previous=scope.groups.find(item=>item.name==='shipping494');assert.ok(previous);
 assert.deepEqual([...previous.files].sort(),input.copyFiles.map(item=>item.destination).sort());
 for(const item of input.copyFiles)assert.ok(fs.readFileSync(item.destination).equals(fs.readFileSync(pkg.baselineSource+'/'+item.relativePath)),item.destination);
}
if(!materializing){
 fs.mkdirSync(destination,{recursive:true});
 for(const item of pkg.copyFiles){
  const target=path.join(destination,item.relativePath),value=expected.get(item.relativePath);
  fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,value.bytes,{flag:'wx'});fs.chmodSync(target,value.mode);
 }
}
const actual=[];
function list(dir,prefix=''){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
 const relative=prefix?prefix+'/'+entry.name:entry.name;
 if(entry.isDirectory())list(path.join(dir,entry.name),relative);
 else if(entry.isFile())actual.push(relative);
 else throw new Error('Unexpected package member: '+relative);
}}
list(destination);assert.deepEqual(actual.sort(),pkg.copyFiles.map(item=>item.relativePath).sort());
const comparisons=pkg.copyFiles.map(item=>{
 const target=path.join(destination,item.relativePath),after=fs.readFileSync(target),before=fs.readFileSync(item.source);
 assert.ok(after.equals(expected.get(item.relativePath).bytes),item.relativePath);
 return {relativePath:item.relativePath,source:item.source,destination:target,beforeBytes:before.length,afterBytes:after.length,unchanged:after.equals(before)};
});
const changed=comparisons.filter(item=>!item.unchanged),bytes=comparisons.reduce((n,item)=>n+item.afterBytes,0);
assert.equal(changed.length,1);assert.equal(changed[0].relativePath,pkg.changedPath);assert.equal(bytes,799148);
const sourceResult={observedAt:new Date().toISOString(),candidate:496,baselineCandidate:494,source:pkg.baselineSource,output:destination,files:68,bytes,changedFiles:1,unchangedFiles:67,addedFiles:0,removedFiles:0,changedPath:pkg.changedPath,allFilesEqualToExpectedBytes:true,original494SourceChanged:false,geometryCriterionCssPixels:0.001,actualReplay:e+'/ACTUAL-REPLAY.json',offlineVerified:true,independentAdoptionVerdictAssigned:false,comparisons,passed:true};
let manifest;
if(materializing){
 const sourceMap={candidate:496,baselineCandidate:494,baselineSource:pkg.baselineSource,candidateSource:destination,files:68,bytes,baselineBytes,changedFiles:1,unchangedFiles:67,changed,completeFileMap:comparisons,sourceCheck:sourceReceipt,actualReplay:e+'/ACTUAL-REPLAY.json',geometryCriterionCssPixels:0.001,sourceReviewAttribution:pkg.sourceReviewAttribution};
 fs.writeFileSync(r+'/SOURCE-MAP.json',JSON.stringify(sourceMap,null,2)+'\n',{flag:'wx'});
 const reportPath=r+'/REPORT.md',pending='Status: operated; complete package finalization and shipping comparison remain pending.';
 let report=fs.readFileSync(reportPath,'utf8');assert.equal(report.split(pending).length-1,1);
 report=report.replace(pending,'Status: frozen and operated. All 68 complete source files match the expected package; one helper changes and 67 files remain identical to 494. The actual offline presentation is verified.');
 fs.writeFileSync(reportPath,report);
 fs.mkdirSync(e,{recursive:true});fs.writeFileSync(sourceReceipt,JSON.stringify(sourceResult,null,2)+'\n',{flag:'wx'});
 manifest={candidate:496,baselineCandidate:494,fileCount:pkg.publicFiles.length,files:[...pkg.publicFiles],state:'Frozen complete source and operated exact offline replay',source:{files:68,bytes,changedFiles:1,unchangedFiles:67},sourceReviewAttribution:pkg.sourceReviewAttribution,excluded:['.artifacts/**','Raw captured HTML, private runtime/authentication/storage, acquired upstream packages and raw diagnostics']};
 assert.equal(manifest.files.length,83);assert.equal(new Set(manifest.files).size,83);
 fs.writeFileSync(r+'/PUBLIC-MANIFEST.json',JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
 for(const file of manifest.files)assert.ok(fs.statSync(file).isFile(),file);
 input.validation.candidateMaterialization={receipt:sourceReceipt,files:68,bytes,changedFiles:1,unchangedFiles:67,allFilesEqualToExpectedBytes:true};
 input.status='Frozen 496 complete bytes and actual offline replay verified; shipping synchronization remains separate.';
 fs.writeFileSync(inputPath,JSON.stringify(input,null,2)+'\n');
}
if(ship){
 const backup='.artifacts/current-refinements-456/pre-skill496-shipping';fs.mkdirSync(backup);
 for(const file of [scopePath,ledgerPath,...input.copyFiles.map(item=>item.destination)]){
  const target=path.join(backup,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(file,target);
 }
 for(const item of input.copyFiles){fs.copyFileSync(item.source,item.destination);fs.chmodSync(item.destination,fs.statSync(item.source).mode&0o777);assert.ok(fs.readFileSync(item.source).equals(fs.readFileSync(item.destination)));}
 const checked=spawnSync('python3',['scripts/check.py'],{cwd:'.',encoding:'utf8',maxBuffer:16*1024*1024});
 fs.writeFileSync(e+'/PROJECT-CHECK.log',String(checked.stdout||'')+String(checked.stderr||''),{flag:'wx'});
 const check={candidate:496,command:'python3 scripts/check.py',code:checked.status,signal:checked.signal,error:checked.error?.message||null};
 fs.writeFileSync(e+'/PROJECT-CHECK.json',JSON.stringify(check,null,2)+'\n',{flag:'wx'});
 const shipping={observedAt:new Date().toISOString(),candidate:496,previousShippingCandidate:494,shippingRoot:'skills/productive-ui',copiedFiles:68,copiedBytes:799148,changedFrom494:1,unchangedFrom494:67,addedFiles:[],removedFiles:[],files:input.copyFiles,completeSourceBytesEqual:true,normalProjectCheck:check,sourceReview491Remains489:true,independentAdoptionVerdictAssigned:false,currentPublicationsChanged:false,gitStaged:false,gitCommitted:false,gitPushed:false,passed:checked.status===0};
 fs.writeFileSync(shippingReceipt,JSON.stringify(shipping,null,2)+'\n',{flag:'wx'});
 assert.equal(checked.status,0,'Keep the recorded first project-check result.');
 manifest.files.push(shippingReceipt,e+'/PROJECT-CHECK.json',e+'/PROJECT-CHECK.log');manifest.fileCount=86;
 fs.writeFileSync(r+'/PUBLIC-MANIFEST.json',JSON.stringify(manifest,null,2)+'\n');
 input.shippingChanged=true;input.shippingReceipt=shippingReceipt;input.publicationIncludeCount=86;input.publicationScope.exactFiles=86;
 input.publicEvidence.push(shippingReceipt,e+'/PROJECT-CHECK.json',e+'/PROJECT-CHECK.log');
 input.validation.repositoryCheckAfterShippingCopy={...check,receipt:e+'/PROJECT-CHECK.json',log:e+'/PROJECT-CHECK.log',archiveWarningScope:'Original archived-snapshot warnings remain in the complete first log.'};
 input.status='Frozen 496 synchronized to shipping; complete bytes, actual offline replay and normal project check passed. Prior adoption remains exact 489/491.';
 fs.appendFileSync(r+'/REPORT.md','\nThe normal [shipping project check](../../../../evidence/v08/skill-replay-496/PROJECT-CHECK.json) exited 0; its [first log](../../../../evidence/v08/skill-replay-496/PROJECT-CHECK.log) retains existing archived-snapshot link warnings.\n');
 ledger.entries.push({review:'skill-replay-496',kind:'targeted exact offline-presentation repair',candidate:496,baselineCandidate:494,source:input.source,report:input.report,sourceMap:input.sourceMap,evidence:e+'/ACTUAL-REPLAY.json',files:68,bytes:799148,changedFiles:1,unchangedFiles:67,geometryDifferencesBefore:11,geometryDifferencesAfter:0,geometryPrecisionCssPixels:0.001,offline:true,presentationVerified:true,priorSourceReview:{candidate:489,reviewer:491},independentAdoptionVerdictAssigned:false});
 assert.deepEqual(ledger.entries.slice(0,originalEntries.length),originalEntries);
 ledger.finalInputs.skill496={state:input.status,source:input.source,shippingRoot:input.shippingRoot,input:inputPath,report:input.report,receipt:shippingReceipt,normalProjectCheck:e+'/PROJECT-CHECK.json'};
 ledger.latestShippingReceipt=shippingReceipt;
 scope.groups=scope.groups.filter(group=>!['shipping494','frozen-skill496-exact-public'].includes(group.name));
 scope.groups.push({name:'shipping496',files:input.copyFiles.map(item=>item.destination).sort()},{name:'frozen-skill496-exact-public',sourceManifest:input.publicationManifest,files:manifest.files});
 const owned=[];function visit(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const file=path.posix.join(dir,entry.name);if(entry.isDirectory()&&entry.name!=='__pycache__')visit(file);else if(entry.isFile()&&!file.endsWith('.pyc'))owned.push(file);}}
 visit(release);visit('evidence/v08/release-checks/current-refinements-456');
 scope.groups=scope.groups.filter(group=>group.name!=='release456-owned');scope.groups.push({name:'release456-owned',files:[...new Set(owned)].sort()});
 scope.files=[...new Set(scope.groups.flatMap(group=>group.files))].sort();scope.count=scope.files.length;
 scope.shippingFileCount=68;scope.shippingBytes=799148;scope.observedAt=new Date().toISOString();
 scope.status='Exact frozen Skill 496 shipping, checked and operated; earlier source and product verdicts retained.';
 for(const [file,value]of[[inputPath,input],[ledgerPath,ledger],[scopePath,scope]])fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n');
}
console.log(JSON.stringify({candidate:496,output:destination,files:68,bytes,changedFiles:1,unchangedFiles:67,sourceBytesEqual:true,offlineReplayVerified:true,shippingSynchronized:ship,projectCheckExitCode:ship?0:null,sourceReceipt:materializing?sourceReceipt:null,shippingReceipt:ship?shippingReceipt:null,passed:true}));
