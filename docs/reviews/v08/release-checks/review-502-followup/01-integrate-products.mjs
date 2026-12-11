import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {cases} from '../../../../../docs/cases/product-data.js';
import {renderProductStudies} from '../../../../../scripts/render-product-studies.mjs';

const r='docs/reviews/v08/release-checks/review-502-followup';
const e='evidence/v08/release-checks/review-502-followup';
const a='.artifacts/review-502-followup';
const site='https://susuky.github.io/productive-ui/';
const gh='https://github.com/susuky/productive-ui/blob/main/';
const receipt=e+'/01-publication.json';
assert.ok(!fs.existsSync(receipt),'Read the existing publication result before repeating.');
const arguments_=process.argv.slice(2);
assert.equal(arguments_.length,1,'Pass the explicit PUBLICATION-PLAN.json configuration.');
const planPath=path.relative(process.cwd(),path.resolve(arguments_[0])),plan=JSON.parse(fs.readFileSync(planPath,'utf8'));
const specifications=plan.publisherInputs,inputPaths=specifications.map(x=>x.path);
const reviewPaths=plan.reviewInputs.map(x=>x.path);
const reviews=plan.reviewInputs.map(specification=>{
 const review=JSON.parse(fs.readFileSync(specification.path,'utf8'));
 assert.equal(review.reviewer,specification.reviewer);
 return review;
});
const initialReview=reviews.find(x=>x.reviewer===505);
assert.equal(initialReview.skillCandidate,496);
const independent=reviews.find(x=>x.reviewer===plan.adoptionReviewer);
assert.ok(independent);assert.equal(independent.skillCandidate,496);
const selectedReview=id=>reviews.find(review=>review.reviewer===specifications.find(spec=>spec.id===id&&spec.release===plan.current[id]).reviewer);
const entryReview=reviews.find(x=>x.reviewer===507);assert.equal(entryReview.reviewer,507);
const latest=selectedReview('atlas');assert.equal(latest.products.atlas.release,plan.current.atlas);
const collectionReview=reviews.find(x=>x.reviewer===509);assert.equal(collectionReview.reviewer,509);
const nativeReview=reviews.find(x=>x.reviewer===511);assert.equal(nativeReview.reviewer,511);
const latestKanso=selectedReview('kanso');assert.equal(latestKanso.products.kanso.release,plan.current.kanso);
const items=inputPaths.map(p=>JSON.parse(fs.readFileSync(p,'utf8')));
assert.deepEqual(items.map(x=>x.id),specifications.map(x=>x.id));
assert.deepEqual(items.map(x=>x.release),specifications.map(x=>x.release));
const before=structuredClone(cases);
assert.equal(before.reduce((n,product)=>n+product.views.length,0),713);
const expected={atlas:'atlas-layer-500',kanso:'kanso-list-497'},expectedSequence={...expected};
const originals=new Map(),updates=new Map(),copyImages=[],newViews=[];
const get=file=>{if(!originals.has(file))originals.set(file,fs.readFileSync(file,'utf8'));return updates.get(file)??originals.get(file);};
const set=(file,value)=>{get(file);updates.set(file,value);};
const once=(s,old,next)=>{assert.equal(s.split(old).length-1,1,'Expected one current anchor: '+old.slice(0,110));return s.replace(old,next);};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const writeJSON=(file,value)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n');};
const scope=new Set([r+'/01-integrate-products.mjs',r+'/README.md',r+'/AI-DISCOVERABILITY-COLD-REVIEW.md',planPath,'docs/reviews/v08/release-checks/current-refinements-456/63-check-public-install-http.py','evidence/v08/release-checks/current-refinements-456/63-public-install.json',...reviewPaths]);
for(const review of reviews){
 const reviewScope=JSON.parse(fs.readFileSync(review.publicManifest,'utf8')).files;
 assert.ok(Array.isArray(reviewScope)&&reviewScope.every(x=>typeof x==='string'));
 for(const file of reviewScope){assert.ok(!file.startsWith('.artifacts/'));assert.ok(fs.statSync(file).isFile(),file);scope.add(file);}
 scope.add(review.publicManifest);
}
const currentReviewUrl=gh+independent.report;
const currentReviewEn='[Independent actual-use review '+independent.reviewer+']('+currentReviewUrl+'): '+independent.summary.en;
const priorReviewEn='[Independent actual-use review 505]('+gh+initialReview.report+'): '+initialReview.summary.en;
const currentReviewZh='[獨立實際使用審查 '+independent.reviewer+']('+currentReviewUrl+')：'+independent.summary.zh;
const priorReviewZh='[獨立實際使用審查 505]('+gh+initialReview.report+')：'+initialReview.summary.zh;
const priorCombined=reviews.find(x=>x.reviewer===521);assert.equal(priorCombined.skillCandidate,496);
const priorCombinedEn='[Independent combined review 521]('+gh+priorCombined.report+'): '+priorCombined.summary.en;
const priorCombinedZh='[獨立綜合審查 521]('+gh+priorCombined.report+')：'+priorCombined.summary.zh;
const entryReviewUrl=gh+entryReview.report;
const entryReviewEn='[Independent Atlas review 507 — '+entryReview.products.atlas.release+']('+entryReviewUrl+'): '+entryReview.summary.en;
const entryReviewZh='[獨立 Atlas 審查 507 — '+entryReview.products.atlas.release+']('+entryReviewUrl+')：'+entryReview.summary.zh;
const latestReviewUrl=gh+latest.report;
const latestReviewEn='[Independent Atlas review '+latest.reviewer+' — '+latest.products.atlas.release+']('+latestReviewUrl+'): '+(latest.products.atlas.summary??latest.summary).en;
const latestReviewZh='[獨立 Atlas 審查 '+latest.reviewer+' — '+latest.products.atlas.release+']('+latestReviewUrl+')：'+(latest.products.atlas.summary??latest.summary).zh;
const collectionReviewUrl=gh+collectionReview.report;
const collectionReviewEn='[Independent Kanso review 509 — '+collectionReview.products.kanso.release+']('+collectionReviewUrl+'): '+collectionReview.summary.en;
const collectionReviewZh='[獨立 Kanso 審查 509 — '+collectionReview.products.kanso.release+']('+collectionReviewUrl+')：'+collectionReview.summary.zh;
const latestKansoReviewUrl=gh+latestKanso.report;
const latestKansoReviewEn='[Independent Kanso review '+latestKanso.reviewer+' — '+latestKanso.products.kanso.release+']('+latestKansoReviewUrl+'): '+(latestKanso.products.kanso.summary??latestKanso.summary).en;
const latestKansoReviewZh='[獨立 Kanso 審查 '+latestKanso.reviewer+' — '+latestKanso.products.kanso.release+']('+latestKansoReviewUrl+')：'+(latestKanso.products.kanso.summary??latestKanso.summary).zh;
const historicalAtlasReviews=reviews.filter(review=>[511,515,517,519].includes(review.reviewer)&&review.products.atlas?.release!==plan.current.atlas);
const historicalAtlasEn=historicalAtlasReviews.map(review=>'[Independent Atlas review '+review.reviewer+' — '+review.products.atlas.release+']('+gh+review.report+'): '+(review.products.atlas.summary??review.summary).en);
const historicalAtlasZh=historicalAtlasReviews.map(review=>'[獨立 Atlas 審查 '+review.reviewer+' — '+review.products.atlas.release+']('+gh+review.report+')：'+(review.products.atlas.summary??review.summary).zh);
for(const [index,item]of items.entries()){
 const product=cases.find(x=>x.id===item.id);
 assert.equal(product.currentPublication.release,expectedSequence[item.id]);
 assert.equal(item.publication.release,item.release);
 const specification=specifications[index],review=reviews.find(x=>x.reviewer===specification.reviewer);
 assert.ok(item.publication.review.includes(String(specification.priorReviewer)),'Keep the exact prior independent source attribution in the author input.');
 assert.equal(review.products[item.id].release,item.release);
 item.publication.review=review.products[item.id].review;
 item.publication.evidence.push({label:'Independent actual-use review '+review.reviewer+' of '+item.release,href:gh+review.report});
 const manifest=JSON.parse(fs.readFileSync(item.publicManifest,'utf8'));
 assert.ok(Array.isArray(manifest.files)&&manifest.files.every(x=>typeof x==='string'));
 for(const file of manifest.files){assert.ok(!file.startsWith('.artifacts/'));assert.ok(fs.statSync(file).isFile(),file);scope.add(file);}
 scope.add(item.publicManifest);scope.add(inputPaths[index]);
 const ids=new Set(product.views.map(v=>v.id));
 for(const view of item.views){assert.ok(!ids.has(view.id),'Already integrated '+view.id);ids.add(view.id);newViews.push({case:item.id,view:view.id,release:item.release});}
 assert.deepEqual([...item.publication.viewIds].sort(),item.views.map(x=>x.id).sort());
 for(const key of ['desktop','phone'])assert.ok(ids.has(item.publication.defaultViews[key])&&ids.has(item.publication.study[key]));
 product.publicationHistory=[structuredClone(product.currentPublication),...(product.publicationHistory||[])];
 product.currentPublication=item.publication;
 expectedSequence[item.id]=item.release;
 product.views.unshift(...item.views);
 copyImages.push(...item.copyImages);
}
for(const item of items){
 const product=cases.find(x=>x.id===item.id);
 assert.deepEqual([product.currentPublication,...product.publicationHistory].find(x=>x.release===item.release),item.publication);
}
for(const old of before){
 const current=cases.find(x=>x.id===old.id);
 for(const view of old.views)assert.deepEqual(current.views.find(x=>x.id===view.id),view);
 for(const publication of old.publicationHistory||[])assert.deepEqual(current.publicationHistory.find(x=>x.release===publication.release),publication);
 if(items.some(x=>x.id===old.id))assert.deepEqual(current.publicationHistory.find(x=>x.release===old.currentPublication.release),old.currentPublication);
 else assert.deepEqual(current.currentPublication,old.currentPublication);
}
const publicReview='docs/reviews/v08/final-daily-cold-502/PUBLIC-MANIFEST.json';
const reviewFiles=JSON.parse(fs.readFileSync(publicReview,'utf8')).files;
assert.equal(reviewFiles.length,17);
for(const file of reviewFiles){assert.ok(fs.statSync(file).isFile(),file);scope.add(file);}
const atlas=cases.find(x=>x.id==='atlas'),kanso=cases.find(x=>x.id==='kanso');
const selected=['atlas','kanso'].map(id=>{
 const item=items.find(x=>x.id===id&&x.release===plan.current[id]);
 assert.ok(item,'Missing configured current publisher input: '+id);
 assert.equal(cases.find(x=>x.id===id).currentPublication.release,item.release);
 return item;
});
const landing={version:'v08-'+selected.map(x=>x.release.split('-').at(-1)).join('-'),atlas:selected[0].landing,kanso:selected[1].landing};
for(const item of selected)assert.equal(landing[item.id].release,item.release);
const frame=(product,id)=>{
 const view=product.views.find(x=>x.id===id);assert.ok(view&&product.currentPublication.viewIds.includes(id));
 const file='docs/cases/'+view.after;
 const copy=copyImages.find(x=>x.to===file);
 const bytes=fs.readFileSync(copy?.from||file);
 assert.equal(bytes.toString('ascii',1,4),'PNG');
 assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[view.width,view.height]);
 return {...view,file,url:'cases/'+view.after};
};
const ad=frame(atlas,landing.atlas.desktop),ap=frame(atlas,landing.atlas.phone);
const kd=frame(kanso,landing.kanso.writingDesktop),kp=frame(kanso,landing.kanso.writingPhone);
const ko=frame(kanso,landing.kanso.overviewDesktop),kop=frame(kanso,landing.kanso.overviewPhone);
const previousLanding=JSON.parse(fs.readFileSync('evidence/v08/release-checks/current-refinements-456/37-selected-landing.json','utf8'));
const stages=structuredClone(previousLanding.stages);
for(const [name,product,desktop,phone]of [['atlas',atlas,ad,ap],['kanso',kanso,kd,kp],['kanso-overview',kanso,ko,kop]]){
 Object.assign(stages[name],{image:desktop.url,mobileImage:phone.url,width:desktop.width,height:desktop.height,mobileWidth:phone.width,mobileHeight:phone.height,alt:product.title+' — '+desktop.description,sourceRelease:product.currentPublication.release,desktopView:desktop.id,phoneView:phone.id});
}
set('docs/cases/product-data.js','export const cases = '+JSON.stringify(cases,null,2)+';\n');
let html=get('docs/index.html'),js=get('docs/site.js');
for(const name of Object.keys(stages)){
 const old=previousLanding.stages[name],next=stages[name];
 for(const key of ['image','mobileImage'])html=html.replaceAll(old[key],next[key]);
 html=html.replaceAll(esc(old.alt),esc(next.alt));
 js=once(js,JSON.stringify(name)+':'+JSON.stringify(old),JSON.stringify(name)+':'+JSON.stringify(next));
}
html=html.replace(/home\.css\?v=[^"]+/,'home.css?v='+landing.version).replace(/site\.js\?v=[^"]+/,'site.js?v='+landing.version);
const homeSchemaMatch=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);assert.ok(homeSchemaMatch);
const homeSchema=JSON.parse(homeSchemaMatch[1]);
homeSchema.image={...homeSchema.image,url:site+ad.url,width:ad.width,height:ad.height,caption:stages.atlas.alt};
html=once(html,homeSchemaMatch[0],'<script type="application/ld+json">'+JSON.stringify(homeSchema).replaceAll('<','\\u003c')+'</script>');
set('docs/index.html',html);set('docs/site.js',js);
const sourcePath=p=>path.posix.normalize('docs/cases/'+p.report);
const productSummary=(product)=>{const p=product.currentPublication;return '**['+product.title+']('+site+'cases/'+p.study.slug+'/):** '+p.study.description+' '+p.review+' [Source and complete work]('+gh+sourcePath(p)+').';};
const currentMd=product=>{const p=product.currentPublication;return '- ['+product.title+' — '+p.release+']('+site+'cases/'+p.study.slug+'/): '+p.study.description+' '+p.review+' ['+p.evidence[0].label+']('+p.evidence[0].href+'); [Author report]('+gh+sourcePath(p)+').';};
const reviewUrl=gh+'docs/reviews/v08/final-daily-cold-502/REPORT.md';
const reviewEn='[Independent actual-use review 502]('+reviewUrl+') assessed Atlas 500 and Kanso 497 before these repairs. Atlas: first 8.6, try 8.4, daily 7.6, world-class 7.8 / No. Kanso: first 8.8, try 8.8, daily 8.5, world-class 8.4 / No. The original grades and native-operation evidence remain unchanged.';
const reviewZh='[獨立實際使用審查 502]('+reviewUrl+')評估修正前的 Atlas 500 與 Kanso 497。Atlas：第一眼 8.6、試用意願 8.4、日用 7.6、世界級 7.8／No；Kanso：8.8、8.8、8.5、8.4／No。原始分數與原生操作證據完整保留。';
for(const file of ['README.md','README.zh-TW.md']){
 let value=get(file);
 const verificationLabel=file==='README.md'?'release verification':'發布驗證';
 value=once(value,'['+verificationLabel+'](docs/reviews/v08/release-checks/current-refinements-456/README.md)','['+verificationLabel+']('+r+'/README.md)');
 for(const [name,next]of Object.entries(stages)){
  const old=previousLanding.stages[name];
  value=value.replaceAll('docs/'+old.image,'docs/'+next.image).replaceAll('docs/'+old.mobileImage,'docs/'+next.mobileImage);
 }
 value=value.replaceAll('active Today; source '+expected.atlas,'active Today; source '+atlas.currentPublication.release);
 value=value.replaceAll('writing; source '+expected.kanso,'writing; source '+kanso.currentPublication.release).replaceAll('collection; source '+expected.kanso,'collection; source '+kanso.currentPublication.release);
 for(const product of [atlas,kanso]){
  const prefix='**['+product.title+']('+site+'cases/'+product.currentPublication.study.slug+'/)';
  const start=value.indexOf(prefix),end=value.indexOf('\n\n',start);
  assert.ok(start>=0&&end>start);
  const next=file==='README.md'?productSummary(product):prefix+'：**'+landing[product.id].readmeZh+' [來源與完整工作]('+gh+sourcePath(product.currentPublication)+')。';
  value=value.slice(0,start)+next+value.slice(end);
 }
 const english=file==='README.md';
 const marker=english?'### Earlier complete improvements':'### 較早的完整改進';
 const reviewHeading=english?'## Independent reviews':'## 獨立審查';
 const currentReviews=english?[latestReviewEn,latestKansoReviewEn,currentReviewEn]:[latestReviewZh,latestKansoReviewZh,currentReviewZh];
 const earlierReviews=english?[priorReviewEn,priorCombinedEn,entryReviewEn,collectionReviewEn,...historicalAtlasEn,reviewEn]:[priorReviewZh,priorCombinedZh,entryReviewZh,collectionReviewZh,...historicalAtlasZh,reviewZh];
 value=once(value,marker,earlierReviews.join('\n\n')+'\n\n'+marker);
 value=once(value,reviewHeading+'\n\n',reviewHeading+'\n\n'+currentReviews.join('\n\n')+'\n\n');
 const fold=(begin,end,label)=>{
  const start=value.indexOf(begin);
  const stop=end?value.indexOf(end,start):value.indexOf('\n## ',start);
  assert.ok(start>=0&&stop>start,'Existing README section: '+begin);
  const body=value.slice(start,stop).trimEnd();
  value=value.slice(0,start)+'<details>\n<summary>'+label+'</summary>\n\n'+body+'\n\n</details>\n\n'+value.slice(stop);
 };
 fold('<!-- selected-source-496 -->',english?'## From a brief to something you can use':'## 從普通需求到實際可用的產品',english?'Shipping Skill and executed verification':'正式 Skill 與實際驗證');
 fold(earlierReviews[0],reviewHeading,english?'Earlier complete product improvements':'較早的完整產品改進');
 fold(english?'| Exact reviewed product | Original score | Daily use | World-class judgment |':'| 實際受測產品 | 原始分數 | 日常使用 | 世界級判斷 |',null,english?'Earlier independent reviews and original outcomes':'歷次獨立審查與原始結果');
 set(file,value);
}
for(const file of ['docs/llms.txt','docs/reviews/v08/README.md']){
 let value=get(file);
 for(const product of [atlas,kanso]){
  const prefix='- ['+product.title+' — '+expected[product.id]+']';
  const start=value.indexOf(prefix),end=value.indexOf('\n',start);
  assert.ok(start>=0&&end>start);
  value=value.slice(0,start)+currentMd(product)+value.slice(end);
 }
 const marker=file.endsWith('llms.txt')?'## Recent exact-source reviews and executed routes':'## Recent sealed reviews and executed routes';
 value=once(value,marker+'\n\n',marker+'\n\n- '+latestReviewEn+'\n- '+latestKansoReviewEn+'\n- '+entryReviewEn+'\n- '+collectionReviewEn+'\n- '+currentReviewEn+'\n- '+reviewEn+'\n');
 set(file,value);
}
let evidence=get('docs/evidence/index.html');
const productHtml=product=>{const p=product.currentPublication;return '<h3>'+esc(product.title+' · '+p.release)+'</h3><p><a href="../cases/'+p.study.slug+'/">Open the current case study</a>. '+esc(p.study.description)+'</p><p>'+esc(p.review)+' <a href="'+gh+sourcePath(p)+'">Read the exact report</a>. <a href="'+esc(p.evidence[0].href)+'">'+esc(p.evidence[0].label)+'</a>.</p>';};
const start=evidence.indexOf('<h3>Training Atlas · '+expected.atlas+'</h3>');
const end=evidence.indexOf('<h3>Shipping Skill 496</h3>',start);
assert.ok(start>=0&&end>start);
evidence=evidence.slice(0,start)+productHtml(atlas)+productHtml(kanso)+'<p><a href="'+latestReviewUrl+'">Independent Atlas review '+latest.reviewer+' · '+esc(latest.products.atlas.release)+'</a>: '+esc((latest.products.atlas.summary??latest.summary).en)+'</p><p><a href="'+latestKansoReviewUrl+'">Independent Kanso review '+latestKanso.reviewer+' · '+esc(latestKanso.products.kanso.release)+'</a>: '+esc((latestKanso.products.kanso.summary??latestKanso.summary).en)+'</p><p><a href="'+entryReviewUrl+'">Independent Atlas review 507 · '+esc(entryReview.products.atlas.release)+'</a>: '+esc(entryReview.summary.en)+'</p><p><a href="'+collectionReviewUrl+'">Independent Kanso review 509 · '+esc(collectionReview.products.kanso.release)+'</a>: '+esc(collectionReview.summary.en)+'</p><p><a href="'+currentReviewUrl+'">Independent actual-use review '+independent.reviewer+'</a>: '+esc(independent.summary.en)+'</p><p><a href="'+reviewUrl+'">Independent actual-use review 502</a> assessed Atlas 500 (8.6 / 8.4 / 7.6 / 7.8; world-class No) and Kanso 497 (8.8 / 8.8 / 8.5 / 8.4; world-class No). Scores retain their original sources.</p>'+evidence.slice(end);
const schemaMatch=evidence.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);assert.ok(schemaMatch);
const schema=JSON.parse(schemaMatch[1]);
schema.citation=[...new Set([...evidence.matchAll(/<a[^>]+href="(https:\/\/github\.com\/susuky\/productive-ui\/[^"]+)"/g)].map(m=>m[1]))];
evidence=once(evidence,schemaMatch[0],'<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>');
set('docs/evidence/index.html',evidence);
const total=cases.reduce((n,p)=>n+p.views.length,0);
let discovery=get('docs/discoverability/README.md');
const priorSkillSentence='The [fresh source review of Skill 496](../reviews/v08/final-skill-cold-498/REVIEW.md) records Yes for installation, primary use, sole installed use and removal of the nine standing skill groups.';
discovery=once(discovery,priorSkillSentence,latestReviewEn+' '+latestKansoReviewEn+' '+entryReviewEn+' '+collectionReviewEn+' '+currentReviewEn+' The earlier [source review 498 of Skill 496](../reviews/v08/final-skill-cold-498/REVIEW.md) records Yes for installation, primary use, sole installed use and removal of the nine standing skill groups.');
discovery=once(discovery,'**713 matched views**','**'+total+' matched views**');
discovery=once(discovery,'**Atlas 500** and **Kanso 497**','**Atlas '+selected[0].release.split('-').at(-1)+'** and **Kanso '+selected[1].release.split('-').at(-1)+'**');
const oldSentence="Product judgments remain attached to the versions each reviewer actually inspected: the [Kanso 497 visual review](../reviews/v08/final-skill-cold-498/KANSO-497-FIRST-VISUAL.md) scores world-class readiness 7/10 and answers No. Atlas 500's changes have actual replay results; earlier independent product grades keep their original source labels.";
discovery=once(discovery,oldSentence,'The [independent native review 502](../reviews/v08/final-daily-cold-502/REPORT.md) operated Atlas 500 and Kanso 497: first impressions 8.6 / 8.8, daily use 7.6 / 8.5 and world-class scores 7.8 / 8.4, both No. Its three Atlas and two Kanso findings led to the retained 503/504 corrections. Review 505 remains attached to Atlas 503, Kanso 504 and Skill 496. The configured current sources are '+selected.map(x=>x.release).join(' and ')+', each bound only to the independent review of that same release. Original grades retain their exact reviewed source versions.');
set('docs/discoverability/README.md',discovery);
let sitemap=get('docs/sitemap.xml');
const today=new Date().toISOString().slice(0,10);
for(const url of [site,site+'cases/',site+'cases/training-atlas/',site+'cases/kanso/',site+'evidence/']){
 const block=[...sitemap.matchAll(/<url>[\s\S]*?<\/url>/g)].find(m=>m[0].includes('<loc>'+url+'</loc>'));assert.ok(block,url);
 const next=/<lastmod>/.test(block[0])?block[0].replace(/<lastmod>[^<]*<\/lastmod>/,'<lastmod>'+today+'</lastmod>'):block[0].replace('</loc>','</loc><lastmod>'+today+'</lastmod>');
 sitemap=once(sitemap,block[0],next);
}
set('docs/sitemap.xml',sitemap);
for(const file of ['docs/cases/training-atlas/index.html','docs/cases/kanso/index.html'])get(file);
assert.ok(!fs.existsSync(a+'/pre-publication'));
for(const [file,value]of originals){const dest=path.join(a,'pre-publication',file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,value);}
for(const item of copyImages){
 assert.ok(scope.has(item.from),'Selected image must be in its author public manifest: '+item.from);
 const bytes=fs.readFileSync(item.from);
 if(fs.existsSync(item.to))assert.ok(fs.readFileSync(item.to).equals(bytes),item.to);
 else {fs.mkdirSync(path.dirname(item.to),{recursive:true});fs.writeFileSync(item.to,bytes);}
 scope.add(item.to);
}
for(const [file,value]of updates)fs.writeFileSync(file,value);
const studies=await renderProductStudies();
for(const file of [...updates.keys(),...studies.map(x=>x.path)])scope.add(file);
const selection={current:selected.map(x=>({id:x.id,release:x.release,publication:x.publication,views:x.views})),landing};
writeJSON(r+'/SELECTION.json',selection);
writeJSON(r+'/TARGETED-VIEWS.json',{count:newViews.length,views:newViews,baseline:{views:713,commit:'faf4060f46a9b0804f00a996d2ff82e0b69ddb8a'}});
writeJSON(e+'/LANDING.json',{observedAt:new Date().toISOString(),version:landing.version,stages,studies});
for(const file of [r+'/SELECTION.json',r+'/TARGETED-VIEWS.json',e+'/LANDING.json',receipt])scope.add(file);
const report={observedAt:new Date().toISOString(),viewsBefore:before.reduce((n,p)=>n+p.views.length,0),viewsAfter:total,addedViews:newViews.length,originalViewsUnchanged:true,originalHistoriesUnchanged:true,previousCurrentPublicationsRetained:true,selected:selected.map(x=>({id:x.id,release:x.release})),copiedImages:copyImages.length,changed:[...updates.keys(),...studies.map(x=>x.path)],review502SourcesUnchanged:true,review505Sources:Object.entries(initialReview.products).map(([id,product])=>({id,release:product.release})),review507Source:{id:'atlas',release:entryReview.products.atlas.release},review511Source:{id:'atlas',release:nativeReview.products.atlas.release},review509Source:{id:'kanso',release:collectionReview.products.kanso.release},review511Sources:Object.entries(nativeReview.products).map(([id,product])=>({id,release:product.release})),currentReviewBindings:selected.map(item=>({id:item.id,release:item.release,reviewer:selectedReview(item.id).reviewer})),shipping496Unchanged:true,passed:true};
writeJSON(receipt,report);
scope.add(r+'/PUBLIC-MANIFEST.json');
writeJSON(r+'/PUBLIC-MANIFEST.json',{scope:'Exact current '+selected.map(x=>x.release).join(' / ')+' publication; all configured author sources and independent reviews retained',files:[...scope].sort()});
console.log(JSON.stringify(report));
