import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const r='docs/reviews/v08/release-checks/current-refinements-456',e='evidence/v08/release-checks/current-refinements-456';
const receipt=e+'/69-final-product-selection.json';
const read=file=>JSON.parse(fs.readFileSync(file,'utf8')),write=(file,value)=>fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n');
assert.ok(!fs.existsSync(receipt),'Observe the existing 69 receipt.');
assert.ok(!fs.existsSync(e+'/49-selected-products.json'));
for(const name of ['68-public-scope-correction.json','66-complete-495-497-packages.json','67-source496-review498.json'])assert.equal(read(e+'/'+name).passed,true);
const payload=read(r+'/69-FINAL-PRODUCTS.json'),policy=read(r+'/PUBLIC-RELEASE456-FILES.json');
const excluded=new Set(policy.excludedNativeArchives),allowedOwn=new Set(policy.files);
assert.equal(excluded.size,62);
const input499=read(r+'/ATLAS499-PUBLICATION-INPUT.json'),input500=read(r+'/ATLAS500-PUBLICATION-INPUT.json'),input497=read(r+'/KANSO497-PUBLICATION-INPUT.json');
const manifestFiles=[
 ['docs/reviews/v08/atlas-exercise-context-499/PUBLIC-MANIFEST.json',33],
 ['docs/reviews/v08/atlas-layer-500/PUBLIC-MANIFEST.json',25],
 ['docs/reviews/v08/kanso-list-497/PUBLIC-MANIFEST.json',31]
];
const packages=manifestFiles.map(([file,count])=>{
 const value=read(file);assert.equal(value.files.length,count,file);
 for(const item of value.files){assert.equal(typeof item,'string');assert.ok(!excluded.has(item)&&!item.startsWith('.artifacts/')&&!item.includes('/private/'));assert.ok(fs.statSync(item).isFile(),item);}
 return {file,value};
});
const replay=read('evidence/v08/atlas-layer-500/SOURCE-REPLAY.json');
assert.equal(replay.helperExitCode,0);assert.equal(replay.completeSourceBytesEqual,1476);assert.equal(replay.unchanged,1475);
const native=read('evidence/v08/atlas-layer-500/03-matched-menu-layer.json');
assert.equal(native.completeOriginalControlValuesEqual,true);assert.equal(native.controlsCompared,118);assert.equal(native.originalNoteCharacters,2264);assert.equal(native.popupInputFocusedNatively,true);
for(const width of [390,320]){
 const before=native.records.find(x=>x.direction==='before'&&x.width===width),after=native.records.find(x=>x.direction==='a'&&x.width===width);
 assert.ok(before.topmostIsHeader&&after.topmostIsButton);assert.deepEqual(before.button,after.button);assert.deepEqual(before.header,after.header);assert.equal(before.overflow,0);assert.equal(after.overflow,0);
}
assert.ok(read('evidence/v08/atlas-layer-500/PRIMARY-TODAY.json').rows.every(x=>x.overflow===0&&x.text.includes('3 / 5')&&x.text.includes('Continue workout')));
assert.equal(read('evidence/v08/skill-replay-496/PROJECT-CHECK.json').code,0);
assert.equal(read(r+'/FINAL-SKILL496-INPUT.json').candidate,496);
for(const input of [input499,input500,input497])for(const copy of input.extraCase.copyImages)assert.ok(fs.statSync(copy.from).isFile(),copy.from);
const liveData=fs.readFileSync('docs/cases/product-data.js','utf8');
const selection=read(r+'/PREPARED-PRODUCT-SELECTION-492-490.json');
const previousReviews=structuredClone(selection.historyReviews),previousReviewScopes=structuredClone(selection.reviewScopes);
const ledger=read(r+'/REVIEW-LEDGER.json'),oldLedger=structuredClone(ledger.entries);
for(const entry of payload.ledgerEntries){assert.ok(!ledger.entries.some(x=>x.review===entry.review));ledger.entries.push(entry);}
const calendar=payload.calendar495,calReceipt=read('evidence/v08/atlas-navigation-495/CALENDAR-ALIGNED320.json');
assert.equal(calReceipt.records[0].cardTop,calReceipt.records[1].cardTop);assert.ok(calReceipt.records.every(x=>x.overflow===0));
for(const file of calendar.files)assert.ok(fs.statSync(file).isFile(),file);
const pairs495=read('docs/reviews/v08/atlas-navigation-495/MATCHED-PAIRS.json'),pair=pairs495.pairs.find(x=>x.kind==='calendar'&&x.width===320);
assert.ok(pair);pair.originalObservation={before:pair.before,after:pair.after,receipt:pairs495.receipt};
pair.before=calendar.before;pair.after=calendar.after;pair.finalFramingReceipt='evidence/v08/atlas-navigation-495/CALENDAR-ALIGNED320.json';
const input495=read(r+'/ATLAS495-PUBLICATION-INPUT.json'),view495=input495.extraCase.views.find(x=>x.id===calendar.view);
assert.ok(view495);
for(const side of ['Before','After']){
 const key='original'+side,old=view495[key],next=side==='Before'?calendar.before:calendar.after;
 const copy=input495.extraCase.copyImages.find(x=>x.from===old);assert.ok(copy);copy.from=next;view495[key]=next;
}
view495.note+=' Final 320 px framing aligns the card and action tops on both sides; the original first frames remain retained.';
input495.extraCase.publication.evidence.push({label:'Aligned final Calendar comparison at 320 px',href:'https://github.com/susuky/productive-ui/blob/main/evidence/v08/atlas-navigation-495/CALENDAR-ALIGNED320.json'});
const old495=selection.extraCases.findIndex(x=>x.release===input495.release);assert.ok(old495>=0);selection.extraCases[old495]=input495.extraCase;
const manifest495Path='docs/reviews/v08/atlas-navigation-495/PUBLIC-MANIFEST.json',manifest495=read(manifest495Path);
manifest495.files=[...new Set([...manifest495.files,...calendar.files])].sort();assert.equal(manifest495.files.length,44);
for(const input of [input499,input500]){
 assert.ok(!selection.extraCases.some(x=>x.release===input.release));selection.extraCases.push(input.extraCase);
}
const stored497=selection.extraCases.find(x=>x.release===input497.release);assert.deepEqual(stored497,input497.extraCase);
selection.current=[input500.current,input497.current];
selection.landing={version:'v08-500-497',atlas:input500.landing,kanso:input497.landing};
selection.status='Final selected frozen Atlas 500, Kanso 497 and shipping Skill 496. Original reviews remain attached to their exact source candidates.';
selection.shippingSkill={candidate:496,input:r+'/FINAL-SKILL496-INPUT.json',sourceReview:498};
assert.deepEqual(selection.historyReviews,previousReviews);assert.deepEqual(selection.reviewScopes,previousReviewScopes);
assert.deepEqual(ledger.entries.slice(0,oldLedger.length),oldLedger);
const failurePath='docs/reviews/v08/atlas-layer-500/FIRST-FAILURES.md';
let failure=fs.readFileSync(failurePath,'utf8');
const oldEntry='The first comparison driver used the wrong entry for the original plan.';
assert.equal(failure.split(oldEntry).length-1,1);
failure=failure.replace(oldEntry,'The first comparison driver used the schedule label Saturday — Mixed C as the template identity; the actual original draft is Saturday — west room equipment plan. The next attempt searched for a Day templates button at phone width, where the native selector is a combobox. The successful entry is #/plans → Resume draft Saturday — west room equipment plan.');
write('docs/reviews/v08/atlas-navigation-495/MATCHED-PAIRS.json',pairs495);write(r+'/ATLAS495-PUBLICATION-INPUT.json',input495);write(manifest495Path,manifest495);
fs.writeFileSync(failurePath,failure);
write(r+'/FINAL-PRODUCT-SELECTION.json',selection);write(r+'/REVIEW-LEDGER.json',ledger);
const scope=read(r+'/INTEGRATION-SCOPE.json');
const newGroups=[...packages.map(x=>({name:'final-exact-'+path.basename(path.dirname(x.file)),sourceManifest:x.file,files:x.value.files})),{name:'atlas495-final-aligned-calendar',sourceManifest:manifest495Path,files:manifest495.files}];
const names=new Set(newGroups.map(x=>x.name));scope.groups=scope.groups.filter(x=>!names.has(x.name)&&x.name!=='release456-owned');scope.groups.push(...newGroups);
scope.groups.push({name:'release456-owned',files:[...new Set([...policy.files.filter(file=>fs.existsSync(file)),receipt])].sort()});
scope.groups=scope.groups.map(group=>({...group,files:group.files.filter(file=>!excluded.has(file)&&(!(file.startsWith(r+'/')||file.startsWith(e+'/'))||allowedOwn.has(file)))}));
scope.files=[...new Set(scope.groups.flatMap(x=>x.files))].sort();scope.count=scope.files.length;
assert.ok(scope.files.every(file=>!excluded.has(file)));
// Exactly the already excluded native targets; no general website crawl or link audit.
const excludedNames=new Set([...excluded].map(file=>path.posix.basename(file)));
function nativeTarget(file,href){
 let target=href.replaceAll('&amp;','&').split(/[?#]/)[0];
 try{target=decodeURIComponent(target);}catch{}
 if(excluded.has(target))return target;
 if(/^https?:\/\//i.test(target)){
  let url;try{url=new URL(target);}catch{return null;}
  const github=(url.hostname==='github.com'&&url.pathname.startsWith('/susuky/productive-ui/'))||(url.hostname==='raw.githubusercontent.com'&&url.pathname.startsWith('/susuky/productive-ui/'));
  const pages=url.hostname==='susuky.github.io'&&url.pathname.startsWith('/productive-ui/');
  if(!github&&!pages)return null;
  return [...excluded].find(item=>url.pathname.endsWith('/'+item))||null;
 }
 const relative=target.startsWith('/')?target.slice(1):path.posix.normalize(path.posix.join(path.posix.dirname(file),target));
 return excluded.has(relative)?relative:null;
}
const linkCorrections=[];
function editLinks(text,file){
 text=text.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g,(match,label,href)=>{
  const target=nativeTarget(file,href);if(!target)return match;
  linkCorrections.push({file,target,originalHref:href});return label+' (private input)';
 });
 return text.replace(/<a\b([^>]*?)href\s*=\s*(["'])(.*?)\2([^>]*)>([\s\S]*?)<\/a>/gi,(match,left,quote,href,right,label)=>{
  const target=nativeTarget(file,href);if(!target)return match;
  linkCorrections.push({file,target,originalHref:href});return label+' (private input)';
 });
}
const candidateDocuments=scope.files.filter(file=>/\.(?:md|html)$/i.test(file));
let targetedDocuments=0;
for(const file of candidateDocuments){
 const original=fs.readFileSync(file,'utf8');
 if(![...excludedNames].some(name=>original.includes(name)))continue;
 targetedDocuments++;
 let updated;
 if(file.toLowerCase().endsWith('.md')){
  let fence=null;const tick=String.fromCharCode(96).repeat(3);
  updated=original.split('\n').map(line=>{
   const trimmed=line.trimStart(),opening=trimmed.startsWith(tick)?tick:(trimmed.startsWith('~~~')?'~~~':null);
   if(opening){if(fence===opening)fence=null;else if(!fence)fence=opening;return line;}
   return fence?line:editLinks(line,file);
  }).join('\n');
 }else updated=editLinks(original,file);
 if(updated!==original)fs.writeFileSync(file,updated);
}
write(r+'/INTEGRATION-SCOPE.json',scope);
assert.equal(fs.readFileSync('docs/cases/product-data.js','utf8'),liveData);
const result={observedAt:new Date().toISOString(),selected:{atlas:500,kanso:497,skill:496},exactPublicPackages:packages.map(x=>({manifest:x.file,files:x.value.files.length})),alignedCalendar495PublicFiles:manifest495.files.length,newPreparedViews:input499.extraCase.views.length+input500.extraCase.views.length,preparedExtraViews:selection.extraCases.reduce((n,x)=>n+x.views.length,0),ledgerBefore:oldLedger.length,ledgerAfter:ledger.entries.length,oldReviewEntriesUnchanged:true,previousReviewSourceAssociationsUnchanged:true,nativeArchivesExcluded:excluded.size,excludedNativeDownloadLinkCheck:{knownTargets:62,targetedDocuments,corrections:linkCorrections,sourceRecipesAndPlainPathsRetained:true},scopeFiles:scope.count,liveGalleryChanged:false,shippingChanged:false,gitStaged:false,passed:true};
write(receipt,result);console.log(JSON.stringify({observedAt:result.observedAt,selected:result.selected,newPreparedViews:result.newPreparedViews,preparedExtraViews:result.preparedExtraViews,ledgerBefore:result.ledgerBefore,ledgerAfter:result.ledgerAfter,nativeDownloadLinksCorrected:linkCorrections.length,scopeFiles:result.scopeFiles,passed:true}));
