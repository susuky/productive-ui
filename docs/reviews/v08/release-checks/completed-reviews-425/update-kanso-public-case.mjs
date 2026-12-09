import fs from 'node:fs';
import path from 'node:path';
import cp from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../../..');
const dataFile=path.join(root,'docs/cases/product-data.js');
const {cases}=await import(pathToFileURL(dataFile).href);
const original=cp.execFileSync('git',['show','6f944d746259e372a84dd3e524f0833070272821:docs/cases/product-data.js'],{cwd:root,encoding:'utf8',maxBuffer:2*1024*1024});
const oldCases=(await import('data:text/javascript;base64,'+Buffer.from(original).toString('base64'))).cases;
for(const id of ['atlas','kanso']){
 const product=cases.find(p=>p.id===id),previous=oldCases.find(p=>p.id===id).currentPublication;
 product.publicationHistory=product.publicationHistory||[];
 if(previous&&!product.publicationHistory.some(p=>p.report===previous.report))product.publicationHistory.push(previous);
}
const product=cases.find(x=>x.id==='kanso');
const publicBase='products/kanso/v08/iteration-419';
const target=path.join(root,'docs/cases',publicBase);
fs.mkdirSync(target,{recursive:true});
for(const [source,out] of [['matched-before-find-staffing.png','before-staffing390.png'],['matched-after-find-staffing.png','after-staffing390.png'],['deliverable-desktop-read.png','final-desktop-read.png']])fs.copyFileSync(path.join(root,'evidence/v08/novice-builder-419',source),path.join(target,out));
const id='kanso419-find-staffing-phone';
const view={id,label:'Find a passage · phone · 419',width:390,height:844,viewport:{width:390,height:844},description:'The same complete note and the same staffing passage at 390×844.',note:'Actual task arrival: original workspace search takes three actions; the new document map takes two. The complete note text and destination match. No elapsed-time improvement is claimed.',beforeRevision:'Frozen400 with the same complete working note',afterRevision:'Frozen419 Index with the same complete working note',before:publicBase+'/before-staffing390.png',after:publicBase+'/after-staffing390.png',beforeDimensions:{width:390,height:844},afterDimensions:{width:390,height:844},originalBefore:'evidence/v08/novice-builder-419/matched-before-find-staffing.png',originalAfter:'evidence/v08/novice-builder-419/matched-after-find-staffing.png'};
product.views=[view,...product.views.filter(v=>v.id!==id)];
product.currentPublication={...product.currentPublication,
 report:'../reviews/v08/novice-builder-419/RESULT.md',
 task:'Find the staffing passage in the complete working note and continue writing.',
 beforeCommit:'Frozen400',afterCommit:'Frozen419 ordinary-brief output',
 viewIds:[id],defaultViews:{desktop:id,phone:id},
 changes:['A document map exposes meaningful destinations in ordinary text paragraphs.','The same staffing passage is reached in three actions before and two after.','The Index composition preserves a continuous writing surface and uses the existing phone toolbar.'],
 checks:['Matched 390×844 view, complete note text and the same destination block.','The complete native workspace is imported and continued in a genuinely empty recipient.','Final native work contains 37 notes, 142 versions, 25 attachments and one original unfinished draft.'],
 capture:'Two real application captures from the same complete note and arrival task.',
 kept:'Original note blocks, 139 original versions, 25 attachments and the unfinished draft remain; actual new work and its saved versions are retained in the full output.',
 iteration:'Independent ordinary-brief execution using frozen Skill 416, with two rendered compositions and a selected Index design.',
 method:'Before: open search, type the passage name, choose the matching note. After: open the document map and choose the passage. Complete text and destination match.',
 review:'The independent builder result is frozen. Its product review and exact-package adoption judgment are recorded separately.',
 evidence:[
 {label:'Actual result and all original attempts',href:'https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-builder-419/RESULT.md'},
 {label:'Which frames are matched',href:'https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-builder-419/FRAME-PAIRING.md'},
 {label:'Complete source, build and native work',href:'https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-builder-419/REVIEWER-START.md'}
 ]};
fs.writeFileSync(dataFile,'export const cases = '+JSON.stringify(cases,null,2)+';\n');
const renderFile=path.join(root,'docs/cases/products.js');let render=fs.readFileSync(renderFile,'utf8');
const old='  const product = storedProduct.currentPublication?.viewIds.includes(view.id)\n    ? { ...storedProduct, ...storedProduct.currentPublication }\n    : storedProduct;';
const next='  const publication = [storedProduct.currentPublication, ...(storedProduct.publicationHistory || [])]\n    .find((entry) => entry?.viewIds.includes(view.id));\n  const product = publication ? { ...storedProduct, ...publication } : storedProduct;';
if(!render.includes(old))throw new Error('Observed case publication selector changed');
render=render.replace(old,next);fs.writeFileSync(renderFile,render);
const homeFile=path.join(root,'docs/index.html');let home=fs.readFileSync(homeFile,'utf8');
home=home.replace(/(<a href="cases\/\?case=kanso[^>]*>[\s\S]*?<img )([^>]*)(>)/,(_,start,attrs,end)=>start+attrs.replace(/src="[^"]*"/,'src="cases/'+publicBase+'/final-desktop-read.png"').replace(/height="\d*"/,'height="1000"').replace(/alt="[^"]*"/,'alt="Kanso Index presents the complete working note beside its document map"')+end);
fs.writeFileSync(homeFile,home);
console.log(JSON.stringify({case:'kanso',view:id,publicImages:3,previousPublicationsPreserved:cases.filter(x=>['atlas','kanso'].includes(x.id)).map(x=>({id:x.id,reports:x.publicationHistory.map(p=>p.report)}))}));
