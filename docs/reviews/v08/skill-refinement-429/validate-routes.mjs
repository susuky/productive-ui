import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const root='/home/nvidia/ping/productive-ui';
const A=path.join(root,'.artifacts/skill-refinement-429');
const E=path.join(root,'evidence/v08/skill-refinement-429');
const cache=path.join(A,'upstream');
const workspace=path.join(A,'route-workspace');
for(const p of [cache,workspace,E])fs.mkdirSync(p,{recursive:true});
const save=(n,x)=>fs.writeFileSync(path.join(E,n),typeof x==='string'?x:JSON.stringify(x,null,2)+'\n');
const manifests=[];
function add(project,repo,base,files){for(const f of files)manifests.push({project,relative:f,url:'https://raw.githubusercontent.com/'+repo+'/main/'+base+f,path:path.join(cache,project,f)});}
add('taste','Leonxlnx/taste-skill','skills/taste-skill/',['scripts/start.mjs','library/palettes.json','library/type.json','assets/effects/fx.js']);
add('pro','nextlevelbuilder/ui-ux-pro-max-skill','src/ui-ux-pro-max/',['scripts/search.py','scripts/core.py','scripts/design_system.py','scripts/reasoning_contract.py','scripts/preview.py','data/styles.csv','data/colors.csv','data/charts.csv','data/landing.csv','data/products.csv','data/ux-guidelines.csv','data/typography.csv','data/icons.csv','data/motion.csv','data/react-performance.csv','data/app-interface.csv','data/google-fonts.csv','data/ui-reasoning.csv','data/stacks/react.csv']);
add('hallmark','Nutlope/hallmark','skills/hallmark/',['scripts/sloplint.mjs','scripts/sloplint-render.mjs','scripts/photos.json']);
for(const [project,repo] of [['taste','Leonxlnx/taste-skill'],['pro','nextlevelbuilder/ui-ux-pro-max-skill'],['hallmark','Nutlope/hallmark']])manifests.push({project,relative:'LICENSE',url:'https://raw.githubusercontent.com/'+repo+'/main/LICENSE',path:path.join(cache,project,'LICENSE')});
export async function acquire(){
 const results=[];
 for(const item of manifests){
  const startedAt=new Date().toISOString();
  const response=await fetch(item.url);
  const body=Buffer.from(await response.arrayBuffer());
  const result={project:item.project,relative:item.relative,url:item.url,status:response.status,bytes:body.length,startedAt};
  results.push(result);save('01-acquisition.json',results);
  if(!response.ok)throw new Error('Upstream acquisition '+response.status+' '+item.url);
  fs.mkdirSync(path.dirname(item.path),{recursive:true});fs.writeFileSync(item.path,body);
  console.log(JSON.stringify({acquired:item.project+'/'+item.relative,bytes:body.length}));
 }
 return {files:results.length,bytes:results.reduce((n,x)=>n+x.bytes,0),cache};
}
export async function taste(run){
 const script=path.join(cache,'taste/scripts/start.mjs');
 const list=await run('02-taste-types',process.execPath,[script,'types','--page','software'],{cwd:workspace});
 if(list.code!==0)throw new Error('Taste types command failed');
 const types=JSON.parse(fs.readFileSync(path.join(cache,'taste/library/type.json'),'utf8'));
 const palettes=JSON.parse(fs.readFileSync(path.join(cache,'taste/library/palettes.json'),'utf8'));
 const type=types.find(x=>x.id==='geist'&&x.kinds?.software);
 const palette=palettes.find(x=>x.id==='white-link-blue');
 if(!type||!palette)throw new Error('Selected documented library IDs missing');
 const css=await run('03-taste-css',process.execPath,[script,'css','--page','software','--palette',palette.id,'--type',type.id],{cwd:workspace});
 const result={list,css,selected:{type:type.id,palette:palette.id},history:JSON.parse(fs.readFileSync(path.join(workspace,'.taste-skill/history.json'),'utf8'))};
 save('04-taste-result.json',result);return result;
}
export async function pro(run){
 const script=path.join(cache,'pro/scripts/search.py');
 const domain=await run('05-pro-domain','python3',[script,'error summary validation','--domain','ux','--json'],{cwd:workspace});
 const stack=await run('06-pro-stack','python3',[script,'keyboard focus','--stack','react','--json'],{cwd:workspace});
 const output=path.join(workspace,'design-sources');fs.mkdirSync(output,{recursive:true});
 const design=await run('07-pro-design-system','python3',[script,'research reading workspace','--design-system','--tokens','css','--preview','--output-dir',output],{cwd:workspace});
 const result={domain,stack,design,output,files:fs.readdirSync(output)};
 save('08-pro-result.json',result);return result;
}
export async function prepareHallmark(run,chromium){
 let dependencyRoot=root,installed=null;
 try{createRequire(path.join(root,'package.json')).resolve('puppeteer-core');}
 catch{
  dependencyRoot=path.join(A,'tool-runtime');fs.mkdirSync(dependencyRoot,{recursive:true});
  installed=await run('09-puppeteer-dependency','npm',['install','--prefix',dependencyRoot,'--ignore-scripts','--package-lock=false','puppeteer-core'],{cwd:workspace});
  if(installed.code!==0)throw new Error('Puppeteer dependency installation failed');
 }
 const packageFile=createRequire(path.join(dependencyRoot,'noop.js')).resolve('puppeteer-core/package.json');
 const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable',chromium.executablePath()].find(p=>fs.existsSync(p));
 if(!chrome)throw new Error('A supported installed browser is required');
 const result={dependencyRoot,version:JSON.parse(fs.readFileSync(packageFile,'utf8')).version,chrome,installed};
 save('10-hallmark-runtime.json',result);return result;
}
export async function hallmark(run,runtime){
 const script=path.join(cache,'hallmark/scripts/sloplint.mjs');
 const source=path.join(root,'docs/home.css');
 const staticRun=await run('11-hallmark-static',process.execPath,[script,source,'--scope','page','--json'],{cwd:workspace});
 const renderRun=await run('12-hallmark-render',process.execPath,[script,source,'--scope','page','--url','http://127.0.0.1:29200/','--json'],{cwd:workspace,env:{...process.env,CHROME_PATH:runtime.chrome,HALLMARK_PUPPETEER:runtime.dependencyRoot}});
 const staticOutput=JSON.parse(fs.readFileSync(path.join(E,'11-hallmark-static.log'),'utf8'));
 const renderOutput=JSON.parse(fs.readFileSync(path.join(E,'12-hallmark-render.log'),'utf8'));
 const result={staticRun,staticSummary:staticOutput.summary,renderRun,renderSummary:renderOutput.summary,screens:path.join(workspace,'.hallmark/shots')};
 save('13-hallmark-result.json',result);return result;
}
