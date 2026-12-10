import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const r='docs/reviews/v08/skill-capture-frame-494';
const e='evidence/v08/skill-capture-frame-494';
const release='docs/reviews/v08/release-checks/current-refinements-456';
const args=process.argv.slice(2);
const ship=args.includes('--ship');
const positional=args.filter(arg=>arg!=='--ship');
assert.ok(positional.length<=1);
const patch=JSON.parse(fs.readFileSync(r+'/PREPARED-PATCH.json','utf8'));
const destination=positional[0]||patch.candidateSource;
const materializing=path.resolve(destination)===path.resolve(patch.candidateSource);
assert.ok(!ship||materializing,'Shipping uses the default frozen candidate destination.');
assert.ok(!fs.existsSync(destination),'Observe the existing candidate and receipt before repeating materialization.');
const sourceReceipt=e+'/SOURCE-CHECK.json',shippingReceipt=e+'/SHIPPING.json';
if(materializing)assert.ok(!fs.existsSync(sourceReceipt));
if(ship)assert.ok(!fs.existsSync(shippingReceipt));
assert.equal(patch.candidate,494);assert.equal(patch.baselineCandidate,489);
assert.equal(patch.files,68);assert.equal(patch.copyFiles.length,68);
assert.equal(patch.candidateBytes,798720);
const expected=new Map();let beforeBytes=0;
for(const item of patch.copyFiles){
 const source=patch.baselineSource+'/'+item.relativePath;
 assert.equal(item.source,source);
 const stat=fs.statSync(source);assert.ok(stat.isFile());
 assert.equal(stat.size,item.beforeBytes);
 let bytes=fs.readFileSync(source);beforeBytes+=bytes.length;
 if(item.relativePath===patch.changedPath){
  let text=bytes.toString('utf8');assert.ok(text.includes(patch.retainedLine));
  for(const replacement of patch.replacements){
   assert.equal(text.split(replacement.before).length-1,replacement.occurrences);
   text=text.replace(replacement.before,replacement.after);
  }
  assert.ok(text.includes(patch.retainedLine));bytes=Buffer.from(text);
 }
 assert.equal(bytes.length,item.afterBytes);
 expected.set(item.relativePath,{bytes,mode:stat.mode&0o777});
}
assert.equal(beforeBytes,798732);
const disk=fs.statfsSync('.');
assert.ok(100*(disk.blocks-disk.bfree)/disk.blocks<80);
let input,scope,ledger,originalEntries,manifest;
const inputPath=release+'/FINAL-SKILL494-INPUT.json';
const scopePath=release+'/INTEGRATION-SCOPE.json',ledgerPath=release+'/REVIEW-LEDGER.json';
if(materializing){
 input=JSON.parse(fs.readFileSync(inputPath,'utf8'));
 manifest=JSON.parse(fs.readFileSync(r+'/PUBLIC-MANIFEST-INPUT.json','utf8'));
 assert.equal(input.candidate,494);assert.equal(input.shippingChanged,false);
 assert.equal(manifest.files.length,77);
}
if(ship){
 scope=JSON.parse(fs.readFileSync(scopePath,'utf8'));
 ledger=JSON.parse(fs.readFileSync(ledgerPath,'utf8'));
 originalEntries=structuredClone(ledger.entries);
 assert.ok(!ledger.entries.some(entry=>entry.review==='skill-capture-frame-494'));
 const previous=scope.groups.find(group=>group.name==='shipping489');assert.ok(previous);
 assert.deepEqual([...previous.files].sort(),input.copyFiles.map(item=>item.destination).sort());
 for(const item of input.copyFiles){
  assert.equal(item.destination,'skills/productive-ui/'+item.relativePath);
  assert.ok(fs.readFileSync(item.destination).equals(fs.readFileSync(patch.baselineSource+'/'+item.relativePath)),item.destination);
 }
}
fs.mkdirSync(destination,{recursive:true});
for(const item of patch.copyFiles){
 const target=path.join(destination,item.relativePath),value=expected.get(item.relativePath);
 fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,value.bytes,{flag:'wx'});
 fs.chmodSync(target,value.mode);
}
const actual=[];
function list(dir,prefix=''){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const relative=prefix?prefix+'/'+entry.name:entry.name;
  if(entry.isDirectory())list(path.join(dir,entry.name),relative);
  else if(entry.isFile())actual.push(relative);
  else throw new Error('Unexpected package member: '+relative);
 }
}
list(destination);assert.deepEqual(actual.sort(),patch.copyFiles.map(item=>item.relativePath).sort());
const comparisons=patch.copyFiles.map(item=>{
 const target=path.join(destination,item.relativePath),after=fs.readFileSync(target),before=fs.readFileSync(item.source);
 assert.ok(after.equals(expected.get(item.relativePath).bytes),item.relativePath);
 return {relativePath:item.relativePath,source:item.source,destination:target,beforeBytes:before.length,afterBytes:after.length,unchanged:after.equals(before)};
});
const changed=comparisons.filter(item=>!item.unchanged);
assert.equal(changed.length,1);assert.equal(changed[0].relativePath,patch.changedPath);
const bytes=comparisons.reduce((n,item)=>n+item.afterBytes,0);assert.equal(bytes,798720);
const result={observedAt:new Date().toISOString(),candidate:494,baselineCandidate:489,source:patch.baselineSource,output:destination,files:68,bytes,changedFiles:1,unchangedFiles:67,addedFiles:0,removedFiles:0,changedPath:patch.changedPath,sourceScrollRestoreRetained:true,allFilesEqualToExpectedBytes:true,original489SourceChanged:false,independentAdoptionVerdictAssigned:false,comparisons,passed:true};
if(materializing){
 const sourceMap={candidate:494,baselineCandidate:489,baselineSource:patch.baselineSource,candidateSource:destination,files:68,bytes,baselineBytes:beforeBytes,changedFiles:1,unchangedFiles:67,changed,completeFileMap:comparisons,sourceScrollRestoreRetained:true,sourceCheck:sourceReceipt,independentSourceAdoption:'Original 491 review remains on frozen 489; no new adoption or numeric verdict is assigned to 494.'};
 fs.writeFileSync(r+'/SOURCE-MAP.json',JSON.stringify(sourceMap,null,2)+'\n',{flag:'wx'});
 const reportPath=r+'/REPORT.md',pending='Status: prepared; materialization and the operated source/offline comparison await the authorized controller.';
 let report=fs.readFileSync(reportPath,'utf8');assert.equal(report.split(pending).length-1,1);
 report=report.replace(pending,'Status: materialized. All 68 complete files match the expected candidate bytes; one capture helper changes and 67 files remain equal to 489. The operated source/offline comparison has its own receipt.');
 fs.writeFileSync(reportPath,report);
 input.validation.candidateMaterialization={receipt:sourceReceipt,files:68,bytes,changedFiles:1,unchangedFiles:67,allFilesEqualToExpectedBytes:true};
 input.status='Frozen 494 materialized; complete direct-byte comparison passed.';
 manifest.state='Materialized exact complete source and bounded source receipt';
 fs.mkdirSync(e,{recursive:true});fs.writeFileSync(sourceReceipt,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
 fs.writeFileSync(r+'/PUBLIC-MANIFEST.json',JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
 for(const file of manifest.files)assert.ok(fs.statSync(file).isFile(),file);
 fs.writeFileSync(inputPath,JSON.stringify(input,null,2)+'\n');
}
if(ship){
 const backup='.artifacts/current-refinements-456/pre-skill494-shipping';
 fs.mkdirSync(backup);
 for(const file of [scopePath,ledgerPath,...input.copyFiles.map(item=>item.destination)]){
  const target=path.join(backup,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(file,target);
 }
 for(const item of input.copyFiles){
  fs.copyFileSync(item.source,item.destination);fs.chmodSync(item.destination,fs.statSync(item.source).mode&0o777);
  assert.ok(fs.readFileSync(item.source).equals(fs.readFileSync(item.destination)));
 }
 input.shippingChanged=true;input.shippingReceipt=shippingReceipt;
 input.status='Exact 68-file frozen 494 synchronized to shipping; actual capture replay and its normal project check retain separate receipts.';
 input.publicEvidence.push(shippingReceipt);manifest.files.push(shippingReceipt);manifest.fileCount=manifest.files.length;
 input.publicationIncludeCount=manifest.fileCount;input.publicationScope.exactFiles=manifest.fileCount;
 fs.writeFileSync(r+'/PUBLIC-MANIFEST.json',JSON.stringify(manifest,null,2)+'\n');
 ledger.entries.push({review:'skill-capture-frame-494',kind:'targeted source-viewport capture correction',candidate:494,baselineCandidate:489,source:input.source,report:input.report,sourceMap:input.sourceMap,evidence:sourceReceipt,files:68,bytes:798720,changedFiles:1,unchangedFiles:67,changedPath:patch.changedPath,sourceScrollRestoreRetained:true,allFilesEqualToExpectedBytes:true,independentAdoptionVerdictAssigned:false,original491SourceReviewCandidate:489});
 assert.deepEqual(ledger.entries.slice(0,originalEntries.length),originalEntries);
 ledger.finalInputs.skill494={state:input.status,source:input.source,shippingRoot:input.shippingRoot,input:inputPath,report:input.report,receipt:shippingReceipt};
 ledger.latestShippingReceipt=shippingReceipt;
 scope.groups=scope.groups.filter(group=>!['shipping489','frozen-skill494-exact-public'].includes(group.name));
 scope.groups.push({name:'shipping494',files:input.copyFiles.map(item=>item.destination).sort()});
 scope.groups.push({name:'frozen-skill494-exact-public',sourceManifest:input.publicationManifest,files:manifest.files});
 const own=[];
 function visit(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.posix.join(dir,entry.name);
  if(entry.isDirectory()&&entry.name!=='__pycache__')visit(file);
  else if(entry.isFile()&&!file.endsWith('.pyc'))own.push(file);
 }}
 visit(release);visit('evidence/v08/release-checks/current-refinements-456');
 scope.groups=scope.groups.filter(group=>group.name!=='release456-owned');
 scope.groups.push({name:'release456-owned',files:[...new Set(own)].sort()});
 scope.files=[...new Set(scope.groups.flatMap(group=>group.files))].sort();scope.count=scope.files.length;
 scope.shippingFileCount=68;scope.shippingBytes=798720;scope.observedAt=new Date().toISOString();
 scope.status='Frozen Skill 494 synchronized; original source and product reviews retained. Final product integration remains separately selected.';
 for(const [file,value]of [[inputPath,input],[ledgerPath,ledger],[scopePath,scope]])fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n');
 const receipt={observedAt:new Date().toISOString(),candidate:494,previousShippingCandidate:489,shippingRoot:'skills/productive-ui',copiedFiles:68,copiedBytes:798720,changedFrom489:1,unchangedFrom489:67,addedFiles:[],removedFiles:[],files:input.copyFiles,completeSourceBytesEqual:true,originalLedgerEntriesUnchanged:true,originalLedgerEntries:originalEntries.length,ledgerEntriesAfter:ledger.entries.length,sourceReview491Remains489:true,independentAdoptionVerdictAssigned:false,publicCandidateFiles:manifest.fileCount,scopeFiles:scope.count,currentPublicationsChanged:false,gitStaged:false,gitCommitted:false,gitPushed:false,passed:true};
 fs.writeFileSync(shippingReceipt,JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
}
console.log(JSON.stringify({candidate:494,output:destination,files:68,bytes,changedFiles:1,unchangedFiles:67,allFilesEqualToExpectedBytes:true,shippingSynchronized:ship,sourceReceipt:materializing?sourceReceipt:null,shippingReceipt:ship?shippingReceipt:null,passed:true}));
