import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {cases} from '../../../../../docs/cases/product-data.js';

const r='docs/reviews/v08/release-checks/current-refinements-456';
const e='evidence/v08/release-checks/current-refinements-456';
const selectionPath=process.argv[2]||r+'/FINAL-PRODUCT-SELECTION.json';
const selection=JSON.parse(fs.readFileSync(selectionPath,'utf8'));
const reportPath=e+'/49-selected-products.json';
assert.ok(!fs.existsSync(reportPath),'Observe the existing 49 receipt before repeating this mutation.');
assert.equal(selection.current.length,2);
assert.deepEqual(selection.current.map(x=>x.id).sort(),['atlas','kanso']);
const oldHistory=JSON.parse(fs.readFileSync(r+'/HISTORY-472-473-480-PREPARED.json','utf8'));
const recent=JSON.parse(fs.readFileSync(r+'/VIEWS-484-485-PREPARED.json','utf8'));
const groups=oldHistory.cases.map(x=>({id:x.id,views:x.views,publications:x.publications,copyImages:[]}));
for(const item of [...recent.cases,...(selection.extraCases||[])]){
 let group=groups.find(x=>x.id===item.id);
 if(!group){group={id:item.id,views:[],publications:[],copyImages:[]};groups.push(group);}
 group.views.unshift(...item.views);
 group.publications.unshift(...(item.publications||[item.publication]));
 group.copyImages.push(...(item.copyImages||[]));
}
for(const revised of selection.historyReviews||[]){
 const group=groups.find(x=>x.id===revised.id);
 const index=group.publications.findIndex(x=>x.release===revised.publication.release);
 assert.ok(index>=0,'Only pending new histories can be completed here.');
 assert.deepEqual([...group.publications[index].viewIds].sort(),[...revised.publication.viewIds].sort());
 group.publications[index]=revised.publication;
}
const before=structuredClone(cases);
const oldViewCount=before.reduce((sum,x)=>sum+x.views.length,0);
const newIds=new Set();
for(const group of groups){
 const product=cases.find(x=>x.id===group.id);assert.ok(product);
 for(const view of group.views){
  assert.ok(!product.views.some(x=>x.id===view.id)&&!newIds.has(view.id),'View already integrated: '+view.id);
  newIds.add(view.id);
 }
 for(const publication of group.publications){
  assert.ok(!(product.publicationHistory||[]).some(x=>x.release===publication.release),'History already present: '+publication.release);
  assert.ok(publication.viewIds.every(id=>group.views.some(x=>x.id===id)));
 }
}
for(const item of selection.current){
 const group=groups.find(x=>x.id===item.id);
 assert.equal(item.publication.release,item.release);
 assert.ok(group.publications.some(x=>x.release===item.release),'Selected source must be a prepared exact publication.');
 assert.ok(item.publication.viewIds.every(id=>group.views.some(x=>x.id===id)));
 for(const key of ['desktop','phone']){
  assert.ok(item.publication.viewIds.includes(item.publication.defaultViews[key]));
  assert.ok(item.publication.viewIds.includes(item.publication.study[key]));
 }
 assert.ok(item.publication.evidence.length>0&&item.publication.review.trim());
 fs.accessSync(path.resolve('docs/cases',item.publication.report));
}
assert.equal(selection.landing.atlas.release,selection.current.find(x=>x.id==='atlas').release);
assert.equal(selection.landing.kanso.release,selection.current.find(x=>x.id==='kanso').release);
const publicGroups=[];
for(const item of [...recent.cases,...(selection.extraCases||[])]){
 if(!item.publicManifest)continue;
 const manifest=JSON.parse(fs.readFileSync(item.publicManifest,'utf8'));
 assert.ok(Array.isArray(manifest.files));
 publicGroups.push({name:'selected-history-'+(item.release||item.publication.release),sourceManifest:item.publicManifest,files:manifest.files});
}
publicGroups.push(...(selection.reviewScopes||[]));
for(const group of publicGroups)for(const file of group.files){
 assert.ok(!file.startsWith('.artifacts/'));
 assert.ok(fs.statSync(file).isFile(),file);
}
const disk=fs.statfsSync('.');
assert.ok(100*(disk.blocks-disk.bfree)/disk.blocks<80,'Disk allocation must remain below 80%.');
const scopePath=r+'/INTEGRATION-SCOPE.json';
const scope=JSON.parse(fs.readFileSync(scopePath,'utf8'));
const backup='.artifacts/current-refinements-456/pre-selected-products49';
fs.mkdirSync(backup);
fs.copyFileSync('docs/cases/product-data.js',backup+'/product-data.js');
fs.copyFileSync(scopePath,backup+'/INTEGRATION-SCOPE.json');
const copied=[];
for(const group of groups)for(const item of group.copyImages){
 const bytes=fs.readFileSync(item.from);
 if(fs.existsSync(item.to))assert.ok(fs.readFileSync(item.to).equals(bytes),item.to);
 else{fs.mkdirSync(path.dirname(item.to),{recursive:true});fs.writeFileSync(item.to,bytes);}
 assert.ok(fs.readFileSync(item.to).equals(bytes),item.to);
 copied.push(item);
}
for(const group of groups){
 for(const view of group.views)for(const phase of ['before','after'])fs.accessSync('docs/cases/'+view[phase]);
 const product=cases.find(x=>x.id===group.id),selected=selection.current.find(x=>x.id===group.id);
 product.views.unshift(...group.views);
 const newHistory=group.publications.filter(x=>x.release!==selected?.release);
 if(selected){
  const prior=structuredClone(product.currentPublication);
  if(prior&&!product.publicationHistory?.some(x=>x.release===prior.release))newHistory.push(prior);
  product.currentPublication=selected.publication;
 }
 product.publicationHistory=[...newHistory,...(product.publicationHistory||[])];
}
for(const old of before){
 const product=cases.find(x=>x.id===old.id);
 for(const view of old.views)assert.deepEqual(product.views.find(x=>x.id===view.id),view);
 for(const publication of old.publicationHistory||[])assert.deepEqual(product.publicationHistory.find(x=>x.release===publication.release),publication);
 if(old.currentPublication&&selection.current.some(x=>x.id===old.id))assert.deepEqual(product.publicationHistory.find(x=>x.release===old.currentPublication.release),old.currentPublication);
 else assert.deepEqual(product.currentPublication,old.currentPublication);
}
const queue=JSON.parse(fs.readFileSync(r+'/TARGETED-VIEWS-THROUGH-471.json','utf8'));
queue.views.push(...groups.flatMap(group=>group.views.map(view=>{
 const product=cases.find(x=>x.id===group.id);
 const publication=[product.currentPublication,...product.publicationHistory].find(x=>x.viewIds.includes(view.id));
 return {case:group.id,view:view.id,release:publication.release};
})));
assert.equal(new Set(queue.views.map(x=>x.view)).size,queue.views.length);
queue.count=queue.views.length;queue.workingViews=cases.reduce((sum,x)=>sum+x.views.length,0);
queue.status='Exact unverified additions after the completed 559 + 18 baseline, plus current defaults. Final selection integrated by module 49.';
queue.sourceReceipts.push(reportPath);
fs.writeFileSync('docs/cases/product-data.js','export const cases = '+JSON.stringify(cases,null,2)+';\n');
fs.writeFileSync(r+'/TARGETED-VIEWS-FINAL.json',JSON.stringify(queue,null,2)+'\n',{flag:'wx'});
fs.writeFileSync(r+'/FINAL-LANDING-SELECTION.json',JSON.stringify(selection.landing,null,2)+'\n',{flag:'wx'});
publicGroups.push({name:'selected-product-data-and-case-images',files:['docs/cases/product-data.js',...copied.map(x=>x.to)]});
const names=new Set(publicGroups.map(x=>x.name));
scope.groups=scope.groups.filter(x=>!names.has(x.name));scope.groups.push(...publicGroups);
const releasePolicy=JSON.parse(fs.readFileSync(r+'/PUBLIC-RELEASE456-FILES.json','utf8'));
const allowedOwn=new Set(releasePolicy.files);
const own=releasePolicy.files.filter(file=>fs.existsSync(file));
own.push(reportPath);
scope.groups=scope.groups.filter(x=>x.name!=='release456-owned');
scope.groups.push({name:'release456-owned',files:[...new Set(own)].sort()});
const excludedNativePaths=new Set(releasePolicy.excludedNativeArchives);
scope.groups=scope.groups.map(group=>({...group,files:group.files.filter(file=>!excludedNativePaths.has(file)&&(!(file.startsWith(r+'/')||file.startsWith(e+'/'))||allowedOwn.has(file)))}));
scope.files=[...new Set(scope.groups.flatMap(x=>x.files))].sort();scope.count=scope.files.length;
scope.observedAt=new Date().toISOString();
fs.writeFileSync(scopePath,JSON.stringify(scope,null,2)+'\n');
const report={
 observedAt:new Date().toISOString(),viewsBefore:oldViewCount,viewsAfter:queue.workingViews,
 addedViews:newIds.size,targetedQueueViews:queue.count,originalViewsUnchanged:true,originalHistoriesUnchanged:true,previousCurrentPublicationsRetained:true,
 currentPublications:selection.current.map(x=>({case:x.id,release:x.release})),copiedImages:copied.length,
 scopeFiles:scope.count,shippingChanged:false,gitStaged:false,gitCommitted:false,gitPushed:false,passed:true
};
fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(report));
