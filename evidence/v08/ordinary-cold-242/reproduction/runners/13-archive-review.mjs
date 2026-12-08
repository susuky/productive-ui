import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';

const ROOT='/home/nvidia/ping/productive-ui';
const BASE=ROOT+'/.artifacts/ordinary-cold-242';
const EVIDENCE=ROOT+'/evidence/v08/ordinary-cold-242';
const OUT=EVIDENCE+'/reproduction';
const require=createRequire(ROOT+'/package.json');
fs.mkdirSync(OUT,{recursive:true});
const copied=[];
function copy(source,destination){
 fs.mkdirSync(path.dirname(destination),{recursive:true});
 fs.cpSync(source,destination,{recursive:true});
 copied.push({source:path.relative(ROOT,source),destination:path.relative(ROOT,destination)});
}
copy(BASE+'/source',OUT+'/source');
copy(BASE+'/installed-package',OUT+'/installed-package');
copy(BASE+'/skill-exercise',OUT+'/skill-exercise');
for(const name of fs.readdirSync(BASE).filter(name=>name.endsWith('.mjs')).sort()){
 copy(BASE+'/'+name,OUT+'/runners/'+name);
}
for(const name of ['inputs.json','winter-bookfair.svg','seaside-walk.svg']){
 copy(BASE+'/'+name,OUT+'/inputs/'+name);
}
for(const name of ['root-setup.json','installed-package-origin.json']){
 copy(EVIDENCE+'/'+name,OUT+'/provenance/'+name);
}
const versions={};
for(const name of ['playwright','@axe-core/playwright']){
 try{versions[name]=JSON.parse(fs.readFileSync(require.resolve(name+'/package.json'),'utf8')).version;}
 catch(error){versions[name]={observedError:String(error)};}
}
fs.writeFileSync(OUT+'/runtime-observed.json',JSON.stringify({
 recordedAt:new Date().toISOString(),
 node:process.version,platform:process.platform,arch:process.arch,
 packages:versions,
 originalRoot:ROOT,
 pythonCommand:'/home/nvidia/ping/markword/.venv/bin/python',
 nodeCommand:'/home/nvidia/.nvm/versions/node/v24.15.0/bin/node',
 chromiumExecutable:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
 ports:[24910,24911,24912,24913,24914,24920],
 locale:'zh-TW',
 viewports:[{width:1440,height:960},{width:390,height:844}]
},null,2)+'\n');

const repos=[
'GoogleChrome/modern-web-guidance',
'google-labs-code/stitch-skills',
'jakubkrehel/skills',
'Leonxlnx/taste-skill',
'pbakaus/impeccable',
'nextlevelbuilder/ui-ux-pro-max-skill',
'Nutlope/hallmark',
'cathrynlavery/diagram-design',
'dickwu/apple-design-skill'
];
const sources=repos.flatMap(repo=>['README.md','LICENSE'].map(file=>({repo,file})));
sources.push({repo:'jakubkrehel/skills',file:'skills/better-interface/SKILL.md'});
sources.push({repo:'Leonxlnx/taste-skill',file:'skills/taste-skill/SKILL.md'});
const requests=await Promise.allSettled(sources.map(async item=>{
 const url='https://raw.githubusercontent.com/'+item.repo+'/main/'+item.file;
 const destination=OUT+'/official-sources/'+item.repo.replace('/','_')+'/'+item.file;
 const record={...item,url,retrievedAt:new Date().toISOString()};
 try{
  const response=await fetch(url,{signal:AbortSignal.timeout(30000)});
  record.httpStatus=response.status;
  const body=await response.text();
  if(response.ok){
   fs.mkdirSync(path.dirname(destination),{recursive:true});
   fs.writeFileSync(destination,body);
   record.saved=path.relative(ROOT,destination);
  }else{
   record.response=body.slice(0,1000);
  }
 }catch(error){record.error=String(error);}
 return record;
}));
const sourceResults=requests.map((result,i)=>result.status==='fulfilled'?result.value:{...sources[i],error:String(result.reason)});
fs.writeFileSync(OUT+'/official-sources.json',JSON.stringify(sourceResults,null,2)+'\n');
function counts(directory){
 let files=0,bytes=0;
 for(const entry of fs.readdirSync(directory,{withFileTypes:true})){
  const file=path.join(directory,entry.name);
  if(entry.isDirectory()){const child=counts(file);files+=child.files;bytes+=child.bytes;}
  else if(entry.isFile()){files++;bytes+=fs.statSync(file).size;}
 }
 return {files,bytes};
}
const result={
 completed:true,
 recordedAt:new Date().toISOString(),
 copied,
 categories:{
  source:counts(OUT+'/source'),
  installedPackage:counts(OUT+'/installed-package'),
  runners:counts(OUT+'/runners'),
  inputs:counts(OUT+'/inputs'),
  skillExercise:counts(OUT+'/skill-exercise')
 },
 officialReadmesSaved:sourceResults.filter(row=>row.file==='README.md'&&row.saved).length,
 officialSourceFailures:sourceResults.filter(row=>!row.saved),
 note:'Original files copied without edits. Browser profiles are runtime state; native task inputs and all original runners are preserved. No product, canonical package, Git or running service changed.'
};
fs.writeFileSync(EVIDENCE+'/13-archive-review-result.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
