import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const r='docs/reviews/v08/skill-stitch-contract-489';
const e='evidence/v08/skill-stitch-contract-489';
const release='docs/reviews/v08/release-checks/current-refinements-456';
const patch=JSON.parse(fs.readFileSync(r+'/PREPARED-PATCH.json','utf8'));
const official=JSON.parse(fs.readFileSync(r+'/OFFICIAL-CONTRACTS.json','utf8'));
const manifestInput=JSON.parse(fs.readFileSync(r+'/PUBLIC-MANIFEST-INPUT.json','utf8'));
const destination=process.argv[2]||patch.candidateSource;
const materializing=path.resolve(destination)===path.resolve(patch.candidateSource);
const receipt=e+'/SOURCE-CHECK.json';
assert.ok(!fs.existsSync(destination),'Destination already exists. Observe its existing state before continuing.');
if(materializing)assert.ok(!fs.existsSync(receipt),'Observe the existing source receipt before repeating materialization.');
assert.equal(patch.baselineCandidate,486);assert.equal(patch.candidate,489);
assert.equal(patch.copyFiles.length,68);assert.equal(patch.candidateBytes,798732);
assert.equal(new Set(patch.copyFiles.map(item=>item.relativePath)).size,68);
assert.equal(official.sources.length,3);
assert.ok(official.sources.every(source=>source.httpStatus===200&&source.bodyComplete&&source.independentRead.nextLine===null));
const disk=fs.statfsSync('.');
assert.ok(100*(disk.blocks-disk.bfree)/disk.blocks<80,'Disk allocation must remain below 80%.');
const expected=new Map();
let sourceBytes=0;
for(const item of patch.copyFiles){
 assert.equal(item.source,patch.baselineSource+'/'+item.relativePath);
 const stat=fs.statSync(item.source);
 assert.ok(stat.isFile());assert.ok(!fs.lstatSync(item.source).isSymbolicLink());
 assert.equal(stat.size,item.beforeBytes,item.source);
 let bytes=fs.readFileSync(item.source);
 sourceBytes+=bytes.length;
 if(item.relativePath===patch.changedPath){
  let text=bytes.toString('utf8');
  assert.equal(Buffer.byteLength(text),patch.beforeBytes);
  assert.ok(text.includes(patch.retainedInstruction));
  for(const replacement of patch.replacements){
   assert.equal(text.split(replacement.before).length-1,replacement.occurrences,replacement.before);
   text=text.replaceAll(replacement.before,replacement.after);
  }
  assert.ok(text.includes(patch.retainedInstruction));
  for(const replacement of patch.replacements){
   assert.ok(!text.includes(replacement.before),replacement.before);
   assert.ok(text.includes(replacement.after),replacement.after);
  }
  bytes=Buffer.from(text);
  assert.equal(bytes.length,patch.afterBytes);
 }
 assert.equal(bytes.length,item.afterBytes,item.relativePath);
 expected.set(item.relativePath,{bytes,mode:stat.mode&0o777});
}
assert.equal(sourceBytes,patch.baselineBytes);
fs.mkdirSync(destination,{recursive:true});
for(const item of patch.copyFiles){
 const target=path.join(destination,item.relativePath);
 const value=expected.get(item.relativePath);
 fs.mkdirSync(path.dirname(target),{recursive:true});
 fs.writeFileSync(target,value.bytes,{flag:'wx'});
 fs.chmodSync(target,value.mode);
}
const actual=[];
function visit(dir,prefix=''){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const relative=prefix?prefix+'/'+entry.name:entry.name;
  if(entry.isDirectory())visit(path.join(dir,entry.name),relative);
  else if(entry.isFile())actual.push(relative);
  else throw new Error('Unexpected non-file package member: '+relative);
 }
}
visit(destination);
assert.deepEqual(actual.sort(),patch.copyFiles.map(item=>item.relativePath).sort());
const comparisons=patch.copyFiles.map(item=>{
 const target=path.join(destination,item.relativePath);
 const after=fs.readFileSync(target);
 const before=fs.readFileSync(item.source);
 assert.ok(after.equals(expected.get(item.relativePath).bytes),item.relativePath);
 return {relativePath:item.relativePath,source:item.source,destination:target,beforeBytes:before.length,afterBytes:after.length,unchanged:after.equals(before)};
});
const changed=comparisons.filter(item=>!item.unchanged);
assert.equal(changed.length,1);
assert.equal(changed[0].relativePath,patch.changedPath);
assert.equal(comparisons.filter(item=>item.unchanged).length,67);
const bytes=comparisons.reduce((n,item)=>n+item.afterBytes,0);
assert.equal(bytes,798732);
const result={
 observedAt:new Date().toISOString(),candidate:489,baselineCandidate:486,source:patch.baselineSource,output:destination,
 files:68,bytes,changedFiles:1,unchangedFiles:67,addedFiles:0,removedFiles:0,
 changedPath:patch.changedPath,allFilesEqualToExpectedBytes:true,actualSchemaInstructionRetained:true,
 parameterReplacementOccurrences:patch.replacements.reduce((n,item)=>n+item.occurrences,0),
 officialContracts:r+'/OFFICIAL-CONTRACTS.json',originalRetrievalReceipt:official.originalRetrievalReceipt,
 fullOfficialContractsRead:3,officialBodiesPublished:false,
 remoteStitchOperationPerformed:false,original486SourceChanged:false,
 comparisons,passed:true
};
if(materializing){
 const sourceMap={
  candidate:489,baselineCandidate:486,baselineSource:patch.baselineSource,candidateSource:destination,
  files:68,bytes,baselineBytes:sourceBytes,changedFiles:1,unchangedFiles:67,addedFiles:[],removedFiles:[],
  changed:changed.map(item=>({...item,change:'Current official Stitch V2 parameter spelling'})),
  completeFileMap:comparisons,actualSchemaInstructionRetained:true,
  contractRecord:r+'/OFFICIAL-CONTRACTS.json',sourceCheck:receipt,
  independentSourceAdoption:'Reviewer 482 assessed frozen 486. This correction assigns no new adoption or numeric verdict.',
  remoteStitchOperationPerformed:false
 };
 fs.writeFileSync(r+'/SOURCE-MAP.json',JSON.stringify(sourceMap,null,2)+'\n',{flag:'wx'});
 const reportPath=r+'/REPORT.md';
 let report=fs.readFileSync(reportPath,'utf8');
 const pending='Status: prepared; complete candidate materialization and direct comparison await the authorized controller.';
 assert.equal(report.split(pending).length-1,1);
 report=report.replace(pending,'Status: materialized. All 68 candidate files match the expected complete source; one reference changes and 67 files remain identical.');
 fs.writeFileSync(reportPath,report);
 const inputPath=release+'/FINAL-SKILL489-INPUT.json';
 const input=JSON.parse(fs.readFileSync(inputPath,'utf8'));
 assert.equal(input.candidate,489);assert.equal(input.shippingChanged,false);
 input.status='Complete candidate 489 materialized and directly compared. Shipping synchronization and its normal check remain to run.';
 input.validation.candidateMaterialization={receipt,files:68,bytes:798732,changedFiles:1,unchangedFiles:67,allFilesEqualToExpectedBytes:true};
 fs.writeFileSync(inputPath,JSON.stringify(input,null,2)+'\n');
 const manifest={...manifestInput,observedAt:new Date().toISOString(),state:'Materialized exact complete source and bounded contract evidence',files:manifestInput.files};
 assert.equal(manifest.files.length,79);assert.equal(new Set(manifest.files).size,79);
 fs.writeFileSync(r+'/PUBLIC-MANIFEST.json',JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
 for(const file of manifest.files.filter(file=>file!==receipt))assert.ok(fs.statSync(file).isFile(),file);
 fs.mkdirSync(e,{recursive:true});
 fs.writeFileSync(receipt,JSON.stringify({...result,publicFileCount:79},null,2)+'\n',{flag:'wx'});
}
console.log(JSON.stringify({candidate:489,output:destination,files:68,bytes,changedFiles:1,unchangedFiles:67,allFilesEqualToExpectedBytes:true,materializedPublicPackage:materializing,remoteStitchOperationPerformed:false,passed:true}));
