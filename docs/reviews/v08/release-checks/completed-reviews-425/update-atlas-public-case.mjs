import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../../..');
const dataFile=path.join(root,'docs/cases/product-data.js');
const {cases}=await import(pathToFileURL(dataFile).href);
const atlas=cases.find(x=>x.id==='atlas');
const source='evidence/v08/actual-refinement-414/screens';
const publicBase='products/training-atlas/v08/iteration-414';
const pairs=[
 {id:'atlas414-today-desktop',label:'Today · desktop · 414',width:1440,height:900,before:'44-before408-home1440.jpg',after:'44-after414-home1440.jpg',out:'home1440',description:'The same complete workspace with 379 records, seven media entries and 13 drafts.'},
 {id:'atlas414-today-phone',label:'Today · phone · 414',width:390,height:844,before:'44-before408-home390.jpg',after:'44-after414-home390.jpg',out:'home390',description:'The same complete workspace on a 390px phone.'},
 {id:'atlas414-plan-phone',label:'Plan · phone · 414',width:390,height:844,before:'41-before408-plan390-original.jpg',after:'41-portable414-plan390-original.jpg',out:'plan390',description:'The complete original 1,256-character Plan note, with the same data and viewport.'},
 {id:'atlas414-plan-text200',label:'Plan · 320px · 200% text · 414',width:320,height:844,before:'41-before408-plan320-text200-original.jpg',after:'41-portable414-plan320-text200-original.jpg',out:'plan320-text200',description:'The complete original Plan note at 320px with root text enlarged to 200%.'}
];
fs.mkdirSync(path.join(root,'docs/cases',publicBase),{recursive:true});
const views=pairs.map(p=>{
 const value={id:p.id,label:p.label,width:p.width,height:p.height,viewport:{width:p.width,height:p.height},description:p.description,note:'Actual rendered applications using the complete original 412 input. The candidate is the independently rebuilt 414 portable application.',beforeRevision:'Frozen 408 source with complete 412 input',afterRevision:'Frozen 414 portable build with the same complete input'};
 for(const phase of ['before','after']){
  const relative=publicBase+'/'+phase+'-'+p.out+'.jpg';
  fs.copyFileSync(path.join(root,source,p[phase]),path.join(root,'docs/cases',relative));
  value[phase]=relative;value[phase+'Dimensions']={width:p.width,height:p.height};value['original'+phase[0].toUpperCase()+phase.slice(1)]=source+'/'+p[phase];
 }
 return value;
});
const ids=views.map(v=>v.id);
atlas.views=[...views,...atlas.views.filter(v=>!ids.includes(v.id))];
atlas.currentPublication={
 ...atlas.currentPublication,
 report:'../reviews/v08/actual-refinement-414/REPORT.md',
 task:'Continue the current training, revisit a recent session and write the complete Plan comfortably.',
 beforeCommit:'Frozen 408 source',afterCommit:'Frozen 414 portable source',
 defaultViews:{desktop:'atlas414-today-desktop',phone:'atlas414-today-phone'},viewIds:ids,
 changes:['Current training and actual weights form one ordered working sheet.','Recent sessions sit in the existing log heading.','A long Plan note uses one scroll owner with a reachable Save action.'],
 checks:['Same complete original input in both versions: 379 records, seven media entries and 13 drafts.','At 320px with 200% text, usable Plan editing height changes from 49px to 642px.','Native typing, Undo/Redo, save and reopen retain the complete 1,442-character continuation.'],
 capture:'Matched application captures at the stated viewport using complete original work.',
 kept:'All original record IDs, seven media entries and original binary contents remain. The completed Plan draft becomes saved versions; the other twelve drafts retain their full values.',
 iteration:'Fourteen changed files, independent portable build and complete native continuation.',
 method:'Rendered original and independently reconstructed candidate with the same complete input. Direct text enlargement and native Chromium 200% zoom are recorded separately.',
 review:'414 implementation and matched evidence are complete. Its own independent product review is recorded separately; earlier scores remain attached to their original source.',
 evidence:[
 {label:'Complete before/after report',href:'https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-414/REPORT.md'},
 {label:'Build and run the complete source',href:'https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-414/PORTABLE.md'},
 {label:'Complete native output',href:'https://github.com/susuky/productive-ui/blob/main/evidence/v08/actual-refinement-414/natives/42-complete-final.atlas'}
 ]
};
fs.writeFileSync(dataFile,'export const cases = '+JSON.stringify(cases,null,2)+';\n');
const homeFile=path.join(root,'docs/index.html');let home=fs.readFileSync(homeFile,'utf8');
home=home.replace('One skill to design and build your UI.','Productive UI · Your design engineer.');
home=home.replace('cases/products/training-atlas/v08/iteration-314/after-today-normal-1440x900.jpg','cases/'+publicBase+'/after-home1440.jpg');
home=home.replace('Training Atlas brings the active workout, compact daily records and exercise progress into one view','Training Atlas orders the current workout, actual exercise weights and recent training in one view');
fs.writeFileSync(homeFile,home);
console.log(JSON.stringify({case:'atlas',views:ids,publicImages:pairs.length*2,homeCurrentImage:'cases/'+publicBase+'/after-home1440.jpg'}));
