import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {cases} from '../../../../../docs/cases/product-data.js';
import {renderProductStudies} from '../../../../../scripts/render-product-studies.mjs';

const r='docs/reviews/v08/release-checks/current-refinements-456';
const e='evidence/v08/release-checks/current-refinements-456';
const site='https://susuky.github.io/productive-ui/';
const configPath=process.argv[2]||r+'/FINAL-LANDING-SELECTION.json';
const selected=JSON.parse(fs.readFileSync(configPath,'utf8'));
assert.match(selected.version,/^[a-zA-Z0-9-]+$/);
assert.ok(selected.atlas.readmeZh?.trim()&&selected.kanso.readmeZh?.trim(),'Write the selected-source Traditional Chinese summaries before applying the landing update');
const reportPath=e+'/37-selected-landing.json';
assert.ok(!fs.existsSync(reportPath),'Observe the existing landing receipt before repeating this operation');
const atlas=cases.find(p=>p.id==='atlas'),kanso=cases.find(p=>p.id==='kanso');
assert.equal(atlas.currentPublication.release,selected.atlas.release);
assert.equal(kanso.currentPublication.release,selected.kanso.release);
const frame=(product,id)=>{
 const value=product.views.find(v=>v.id===id);
 assert.ok(value,'Unknown actual view '+id);
 assert.ok(product.currentPublication.viewIds.includes(id),'Selected image must belong to the current exact publication: '+id);
 const file='docs/cases/'+value.after,data=fs.readFileSync(file);
 assert.equal(data.toString('ascii',1,4),'PNG');
 assert.equal(data.readUInt32BE(16),value.width);
 assert.equal(data.readUInt32BE(20),value.height);
 return {...value,file,url:'cases/'+value.after};
};
const ad=frame(atlas,selected.atlas.desktop),ap=frame(atlas,selected.atlas.phone);
const kd=frame(kanso,selected.kanso.writingDesktop),kp=frame(kanso,selected.kanso.writingPhone);
const ko=frame(kanso,selected.kanso.overviewDesktop),kop=frame(kanso,selected.kanso.overviewPhone);
assert.equal(atlas.currentPublication.study.desktop,ad.id);
assert.equal(atlas.currentPublication.study.phone,ap.id);
assert.ok([kd.id,ko.id].includes(kanso.currentPublication.study.desktop));
assert.equal(kanso.currentPublication.study.phone,kanso.currentPublication.study.desktop===kd.id?kp.id:kop.id);
const stage=(product,desktop,phone,title,type,label)=>({
 image:desktop.url,mobileImage:phone.url,width:desktop.width,height:desktop.height,
 mobileWidth:phone.width,mobileHeight:phone.height,href:'cases/'+product.currentPublication.study.slug+'/',
 title,type,alt:product.title+' — '+desktop.description,label,native:true,
 sourceRelease:product.currentPublication.release,desktopView:desktop.id,phoneView:phone.id
});
const stages={
 atlas:stage(atlas,ad,ap,'Your next set, in focus.','TRAINING ATLAS','Inspect the Training Atlas case study'),
 kanso:stage(kanso,kd,kp,'Stay with the writing.','KANSO · WRITING','Inspect Kanso writing and native continuation'),
 'kanso-overview':stage(kanso,ko,kop,'Find the note you need.','KANSO · COLLECTION','Inspect the complete Kanso collection')
};
const files=['docs/index.html','docs/site.js','docs/home.css','README.md','README.zh-TW.md','docs/sitemap.xml',r+'/INTEGRATION-SCOPE.json'];
const originals=new Map(files.map(file=>[file,fs.readFileSync(file,'utf8')]));
const backup='.artifacts/current-refinements-456/pre-selected-landing';
assert.ok(!fs.existsSync(backup));
fs.mkdirSync(backup,{recursive:true});
for(const file of files){const target=path.join(backup,file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(file,target);}
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const replaceOne=(value,old,next)=>{assert.equal(value.split(old).length-1,1,'Expected one anchor: '+old.slice(0,90));return value.replace(old,next);};
const changed=[];
const write=(file,value)=>{if(value!==originals.get(file)){fs.writeFileSync(file,value);changed.push(file);}};
let html=originals.get('docs/index.html');
const kicker=html.match(/<p class="hero-kicker">[\s\S]*?<\/p>/);assert.ok(kicker);
html=replaceOne(html,kicker[0],'<p class="hero-kicker">Design engineer for your agent.</p>');
const stageStart=html.indexOf('<div class="product-stage"');
const stageEnd=html.indexOf('<div class="hero-install"',stageStart);
assert.ok(stageStart>=0&&stageEnd>stageStart);
const arrow='<svg class="link-arrow" viewBox="0 0 16 16" width="1em" height="1em" fill="none" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const buttons=[['atlas','Atlas','Show Training Atlas active Today'],['kanso','Kanso writing','Show Kanso writing'],['kanso-overview','Kanso notes','Show the Kanso collection']];
const tabs=buttons.map(([id,title,label])=>'<button type="button" data-product="'+id+'" aria-label="'+label+'" aria-pressed="'+(id==='atlas')+'">'+title+'</button>').join('');
const initial='<div class="product-stage" id="work" data-product="atlas" data-native="true">\n'+
'<div class="product-tabs" role="group" aria-label="Explore the current product work">'+tabs+'</div>\n'+
'<a class="stage-link" id="stage-link" href="'+stages.atlas.href+'" aria-label="'+stages.atlas.label+'"><picture class="stage-media"><source id="stage-phone" media="(max-width:760px)" srcset="'+ap.url+'" width="'+ap.width+'" height="'+ap.height+'"><img id="stage-image" src="'+ad.url+'" width="'+ad.width+'" height="'+ad.height+'" alt="'+escape(stages.atlas.alt)+'" fetchpriority="high"></picture>'+
'<div class="stage-caption"><div><span id="stage-type">'+stages.atlas.type+'</span><h2 id="stage-title">'+stages.atlas.title+'</h2></div><span class="stage-go" aria-hidden="true">'+arrow+'</span></div></a>\n</div>\n';
html=html.slice(0,stageStart)+initial+html.slice(stageEnd);
html=replaceOne(html,'<div class="install-foot"><a href="studies/current-input/">From an ordinary request</a></div>','');
html=html.replace(/home\.css\?v=[^"]+/,'home.css?v='+selected.version).replace(/site\.js\?v=[^"]+/,'site.js?v='+selected.version);
const updateCard=(value,slug,image,alt)=>{
 const pattern=new RegExp('<a href="cases/'+slug+'/"[^>]*><div class="product-image"><img [^>]+>');
 const match=value.match(pattern);assert.ok(match,'Current case card '+slug);
 const imageTag='<img src="'+image.url+'" alt="'+escape(alt)+'" width="'+image.width+'" height="'+image.height+'" loading="lazy">';
 return replaceOne(value,match[0],match[0].replace(/<img [^>]+>$/,imageTag));
};
html=updateCard(html,'training-atlas',ad,stages.atlas.alt);
html=updateCard(html,'kanso',ko,stages['kanso-overview'].alt);
const setMeta=(property,value)=>{
 const regex=new RegExp('(<meta (?:property|name)="'+property+'" content=")[^"]*(">)');
 assert.ok(regex.test(html),'Existing metadata '+property);
 html=html.replace(regex,(_,open,close)=>open+escape(value)+close);
};
setMeta('og:image',site+ad.url);setMeta('og:image:alt',stages.atlas.alt);setMeta('twitter:image',site+ad.url);
const schemaMatch=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);assert.ok(schemaMatch);
const schema=JSON.parse(schemaMatch[1]);
schema.image={'@type':'ImageObject',url:site+ad.url,width:ad.width,height:ad.height,caption:stages.atlas.alt};
html=replaceOne(html,schemaMatch[0],'<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>');
write('docs/index.html',html);

let js=originals.get('docs/site.js');
const newEntries=Object.entries(stages).map(([key,value])=>JSON.stringify(key)+':'+JSON.stringify(value)).join(',\n');
js=replaceOne(js,'const productStages = {\n','const productStages = {\n'+newEntries+',\n');
const functionStart=js.indexOf('function showProduct(name, remember = false) {');
const functionEnd=js.indexOf('function showProductFromUrl(){',functionStart);
assert.ok(functionStart>=0&&functionEnd>functionStart);
js=js.slice(0,functionStart)+fs.readFileSync(r+'/37-show-product.js.txt','utf8')+js.slice(functionEnd);
js=replaceOne(js,"showProduct(Object.hasOwn(productStages,name)?name:'margin');","showProduct(Object.hasOwn(productStages,name)?name:'atlas');");
write('docs/site.js',js);
write('docs/home.css',originals.get('docs/home.css').trimEnd()+'\n\n'+fs.readFileSync(r+'/37-current-home.css.txt','utf8'));

const markdownImage=(label,view,href)=>'[!['+label+']('+view.file+')]('+href+')';
const atlasImage=markdownImage('Training Atlas — active Today; source '+atlas.currentPublication.release,ad,site+stages.atlas.href);
const kansoImages='| Kanso · writing | Kanso · collection |\n| --- | --- |\n| '+markdownImage('Kanso writing; source '+kanso.currentPublication.release,kd,site+stages.kanso.href)+' | '+markdownImage('Kanso collection; source '+kanso.currentPublication.release,ko,site+stages['kanso-overview'].href)+' |\n';
const summary=(product,label)=>'**['+label+']('+site+'cases/'+product.currentPublication.study.slug+'/):** '+product.currentPublication.study.description+' '+product.currentPublication.review+' [Source and complete work]('+product.currentPublication.evidence[0].href+').';
for(const [file,heading] of [['README.md','## Improve the product through use'],['README.zh-TW.md','## 目前可重播的產品']]){
 let value=originals.get(file);
 const preview=value.match(/\[!\[[^\]]*\]\(docs\/work\/preview\.jpg\)\]\([^)]+\)\n\n/);assert.ok(preview);
 value=replaceOne(value,preview[0],'');
 const command='npx skills add "susuky/productive-ui#skill" --skill productive-ui\n~~~';
 value=replaceOne(value,command,command+'\n\n'+atlasImage);
 const current=file==='README.md'?
  summary(atlas,'Training Atlas')+'\n\n'+summary(kanso,'Kanso')+'\n\n'+kansoImages:
  '**[Training Atlas]('+site+stages.atlas.href+')：**'+selected.atlas.readmeZh+' [來源與完整工作]('+atlas.currentPublication.evidence[0].href+')。\n\n'+
  '**[Kanso]('+site+stages.kanso.href+')：**'+selected.kanso.readmeZh+' [來源與完整工作]('+kanso.currentPublication.evidence[0].href+')。\n\n'+kansoImages;
 value=replaceOne(value,heading,heading+'\n\n'+current+'\n'+(file.endsWith('zh-TW.md')?'### 較早的完整改進':'### Earlier complete improvements'));
 value=value.replace('**[Training Atlas 428]('+site+'cases/training-atlas/)','**[Training Atlas 428]('+githubSource('actual-refinement-428/REPORT.md')+')');
 value=value.replace('**[Kanso 443]('+site+'cases/kanso/)','**[Kanso 443]('+githubSource('ordinary-refinement-443/RESULT.md')+')');
 value=value.replace('**[Kanso 427]('+site+'cases/kanso/)','**[Kanso 427]('+githubSource('actual-refinement-427/RESULT.md')+')');
 write(file,value);
}
function githubSource(relative){return 'https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/'+relative;}

const studies=await renderProductStudies();
const today=new Date().toISOString().slice(0,10);
let sitemap=originals.get('docs/sitemap.xml');
for(const url of [site,site+'cases/'+atlas.currentPublication.study.slug+'/',site+'cases/'+kanso.currentPublication.study.slug+'/']){
 const block=[...sitemap.matchAll(/<url>[\s\S]*?<\/url>/g)].find(m=>m[0].includes('<loc>'+url+'</loc>'));
 assert.ok(block,'Existing sitemap URL '+url);
 const next=/<lastmod>/.test(block[0])?block[0].replace(/<lastmod>[^<]*<\/lastmod>/,'<lastmod>'+today+'</lastmod>'):block[0].replace('</loc>','</loc><lastmod>'+today+'</lastmod>');
 sitemap=replaceOne(sitemap,block[0],next);
}
write('docs/sitemap.xml',sitemap);
const scope=JSON.parse(originals.get(r+'/INTEGRATION-SCOPE.json'));
const releasePolicy=JSON.parse(fs.readFileSync(r+'/PUBLIC-RELEASE456-FILES.json','utf8'));
const allowedOwn=new Set(releasePolicy.files);
const own=releasePolicy.files.filter(file=>fs.existsSync(file));
own.push(reportPath);
scope.groups=scope.groups.filter(g=>g.name!=='release456-owned');
scope.groups.push({name:'release456-owned',files:[...new Set(own)].sort()});
scope.groups=scope.groups.filter(g=>g.name!=='selected-landing-current');
scope.groups.push({name:'selected-landing-current',files:[...new Set([...changed,...studies.map(x=>x.path),ad.file,ap.file,kd.file,kp.file,ko.file,kop.file])]});
const excludedNativePaths=new Set(releasePolicy.excludedNativeArchives);
scope.groups=scope.groups.map(group=>({...group,files:group.files.filter(file=>!excludedNativePaths.has(file)&&(!(file.startsWith(r+'/')||file.startsWith(e+'/'))||allowedOwn.has(file)))}));
scope.files=[...new Set(scope.groups.flatMap(g=>g.files))].sort();scope.count=scope.files.length;
write(r+'/INTEGRATION-SCOPE.json',JSON.stringify(scope,null,2)+'\n');
const report={observedAt:new Date().toISOString(),configPath,version:selected.version,changed,stages,defaultProduct:'atlas',legacyExplicitProductsRetained:['margin','festival','stillwork'],installCommand:'npx skills add "susuky/productive-ui#skill" --skill productive-ui',measuredProof:'3 → 7 complete conversations visible; original inbox measurement',studies,scopeFiles:scope.count,sourceSkillChanged:false,gitStaged:false,gitCommitted:false,gitPushed:false};
fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
