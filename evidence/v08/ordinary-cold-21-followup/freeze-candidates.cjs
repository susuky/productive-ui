(async()=>{
const docsDir='docs/reviews/v08/ordinary-cold-21-followup';
const hOwner='docs/reviews/v08/release-checks/home-23';
const hBefore=path.join(hOwner,'source-before'),hAfter=path.join(hOwner,'source-after');
const inventory=JSON.parse(fs.readFileSync(path.join(outDir,'owned-source-inventory.json'),'utf8'));
const cp=require('child_process');
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>{const f=path.join(dir,e.name);return e.isDirectory()?walk(f):e.isSymbolicLink()?[]:[f];});}
const hFiles=walk(hAfter).sort();
const H23Integration=hFiles.map(source=>({source,target:path.relative(hAfter,source),operation:fs.existsSync(path.join(hBefore,path.relative(hAfter,source)))?'replace':'add'}));
let hPatch='';
for(const {source,target} of H23Integration){if(!/\.(html|css|js|json)$/.test(source))continue;const old=path.join(hBefore,target);const args=['-u','--label','a/'+target,'--label','b/'+target,fs.existsSync(old)?old:'/dev/null',source];const d=cp.spawnSync('diff',args,{encoding:'utf8',maxBuffer:4*1024*1024});if(d.status>1)throw new Error(d.stderr);hPatch+=d.stdout;}
fs.writeFileSync(path.join(hOwner,'owned.patch'),hPatch);
for(const [label,oldRoot,newRoot] of [['A11','docs/studies/current-input/new-product/refinement-10/app','docs/studies/current-input/new-product/refinement-11/app'],['G5','docs/studies/plain-brief-gear/refinement-4/app','docs/studies/plain-brief-gear/refinement-5/app']]){
 let patch='';for(const file of walk(newRoot)){if(!/\.(html|css|js|json|webmanifest)$/.test(file))continue;const old=path.join(oldRoot,path.relative(newRoot,file));const d=cp.spawnSync('diff',['-u','--label','a/'+file,'--label','b/'+file,old,file],{encoding:'utf8'});if(d.status>1)throw new Error(d.stderr);patch+=d.stdout;}fs.writeFileSync(path.join(docsDir,label+'-changes.patch'),patch);
}
const a=pages.A11final;await a.setViewportSize({width:390,height:420});await a.getByRole('button',{name:'照這杯再沖',exact:true}).click();await a.locator('#noteDialog[open]').waitFor();
const repeat=await a.locator('#noteForm').evaluate(e=>({ratingChecked:[...e.querySelectorAll('[name=rating]')].filter(x=>x.checked).map(x=>x.value),favorite:e.querySelector('[name=favorite]').checked,notes:e.querySelector('[name=notes]').value,bean:e.querySelector('[name=bean]').value,recipe:e.querySelector('[name=recipe]').value}));
await snap('A11-repeat-actual-checked-controls-addendum',a);await a.getByRole('button',{name:'捨棄草稿',exact:true}).click();
fs.writeFileSync(path.join(outDir,'A11-repeat-actual-controls-addendum.json'),JSON.stringify(repeat,null,2));
fs.appendFileSync(path.join(docsDir,'tester-addendum.md'),'\n9. The early repeatValues serializer iterated every radio into one object, so its rating value5 was the last unchecked radio rather than the selected rating. The appended actual checked-control readback records no checked rating, favorite false and empty tasting text; bean and recipe are copied. See A11-repeat-actual-controls-addendum.json.\n');
const frozenAt=new Date().toISOString();
const freeze={frozenAt,candidates:['A11','G5','H23'],originalVerdict:'docs/reviews/v08/ordinary-cold-21/phase-1-frozen.json',scores:'Original verdict unchanged. No repaired scores issued.',excludedOwnership:['P6 — root'],candidateSourcePaths:{A11:'docs/studies/current-input/new-product/refinement-11/app/',G5:'docs/studies/plain-brief-gear/refinement-5/app/',H23:'docs/reviews/v08/release-checks/home-23/source-after/'},URLs:{A11:'http://127.0.0.1:5840/studies/current-input/new-product/refinement-11/app/',G5:'http://127.0.0.1:5840/studies/plain-brief-gear/refinement-5/app/',H23:'http://127.0.0.1:5984/',H23workspace:'http://127.0.0.1:5984/demo/',H22comparison:'http://127.0.0.1:5983/'},preview:{taskId:'5a320cbcfcc3412999c58dea0f5dc54a',processId:'5eb9dcd326504137bf07c3f994840159',ports:[5983,5984],serverScript:'evidence/v08/ordinary-cold-21-followup/preview-server.cjs',temporaryRoot:'evidence/v08/ordinary-cold-21-followup/home23-preview',retainedForFreshReview:true},verification:{viewports:[[1440,900],[1024,768],[390,844],[320,568],[390,420]],finalFontSamples:3515,exactFontFailures:0,numericLineHeightFailures:0,nativeNormalSelectSamples:25,finalDocumentOverflowAll:0,downloadsFreshImports:['A11','G5','H23'],syntaxExit:0,repositoryCheckExit:0,H23NavContrast:5.559130060079072,H23Claims:{inbox:'3 → 7',editor:'+132.3%',analytics:'0 → 1'}}};
fs.writeFileSync(path.join(docsDir,'candidate-freeze.json'),JSON.stringify(freeze,null,2));
let report=fs.readFileSync(path.join(docsDir,'implementation.md'),'utf8').replace('{FROZEN_AT}',frozenAt);fs.writeFileSync(path.join(docsDir,'implementation.md'),report);
const manifestPaths=['staging-manifest.json','staging-manifest.txt'];for(const name of manifestPaths)if(!fs.existsSync(path.join(docsDir,name)))fs.writeFileSync(path.join(docsDir,name),'');
const evidenceFiles=fs.readdirSync(outDir,{withFileTypes:true}).flatMap(e=>e.name==='home23-preview'?[]:e.isDirectory()?walk(path.join(outDir,e.name)):e.isSymbolicLink()?[]:[path.join(outDir,e.name)]).map(f=>path.relative(process.cwd(),f));
const stageFiles=[...new Set([...inventory.A11,...inventory.G5,...walk(hOwner),...walk(docsDir),...evidenceFiles,'evidence/v08/ordinary-cold-21-followup/worker-stdout.txt','evidence/v08/ordinary-cold-21-followup/lifecycle.json'])].sort();
const manifest={frozenAt,taskId:freeze.preview.taskId,owner:'ordinary-cold-21',candidateSources:{A11:inventory.A11,G5:inventory.G5,H23:hFiles},H23Integration,H23OwnedPatch:path.join(hOwner,'owned.patch'),stageFiles,exclude:['docs/studies/plain-brief-pottery/refinement-6/','evidence/v08/ordinary-cold-21-followup/home23-preview/','all original A10/P5/G4/H21 and phase-1 review files'],actionsPerformed:{staged:false,committed:false,pushed:false,mainH23TargetsModified:false},preview:freeze.preview};
fs.writeFileSync(path.join(docsDir,'staging-manifest.json'),JSON.stringify(manifest,null,2));
fs.writeFileSync(path.join(docsDir,'staging-manifest.txt'),stageFiles.join('\n')+'\n');
record({type:'candidate-freeze',frozenAt,candidates:freeze.candidates,manifest:path.join(docsDir,'staging-manifest.json')});
return{frozenAt,stageFileCount:stageFiles.length,sourceCounts:{A11:inventory.A11.length,G5:inventory.G5.length,H23:hFiles.length},H23Integration,repeat,manifest:path.join(docsDir,'staging-manifest.json'),ownedPatch:path.join(hOwner,'owned.patch'),screenshots:fs.readdirSync(outDir).filter(x=>x.endsWith('.jpg')).length};
})()
