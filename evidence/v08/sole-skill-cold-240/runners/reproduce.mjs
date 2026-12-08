import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,dirname,relative} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../../..'),archive=resolve(here,'../source');
const scenarios={
 directions:{runner:'preview-directions.mjs',args:[],port:24720},
 v1:{runner:'run-product.mjs',args:['v1','replay'],port:24721},
 'v1-supplement':{runner:'supplement.mjs',args:['v1'],port:24722},
 v2:{runner:'run-product-v2.mjs',args:['v2','replay'],port:24721},
 'v2-supplement':{runner:'supplement.mjs',args:['v2'],port:24722},
 'v3-original-gates':{runner:'package-gates.mjs',args:['v3'],port:24723},
 'v3-original-targeted':{runner:'final-gates.mjs',args:['v3','replay'],port:24721},
 'v3-corrected-gates':{runner:'package-gates-corrected.mjs',args:[],port:24723},
 v4:{runner:'final-gates-v4.mjs',args:['v4','replay'],port:24721},
 'v4-settled':{runner:'settled-images.mjs',args:['v4','replay'],port:24724}
};
const scenario=process.argv[2]||'v4',spec=scenarios[scenario];if(!spec)throw new Error('Choose: '+Object.keys(scenarios).join(', '));
const run=new Date().toISOString().replace(/[:.]/g,'-')+'-'+scenario,base=resolve(root,'.artifacts/sole-skill-cold-240/replays',run),out=resolve(root,'evidence/v08/sole-skill-cold-240/replays',run);
await cp(archive,base,{recursive:true});await mkdir(out,{recursive:true});
const require=createRequire(root+'/package.json'),{chromium}=require('playwright'),chrome=process.env.PUI_CHROME||chromium.executablePath(),port=Number(process.env.PUI_PORT||spec.port);
if(!Number.isInteger(port)||port<1024||port>65535)throw new Error('PUI_PORT must be a valid local port');
let code=await readFile(resolve(here,spec.runner),'utf8');
code=code.replaceAll("'/home/nvidia/ping/productive-ui'",JSON.stringify(root))
 .replaceAll("'.artifacts/sole-skill-cold-240'",JSON.stringify(relative(root,base)))
 .replaceAll("'evidence/v08/sole-skill-cold-240'",JSON.stringify(relative(root,out)))
 .replaceAll("'docs/reviews/v08/sole-skill-cold-240/INPUTS.json'",JSON.stringify(relative(root,resolve(base,'INPUTS.json'))))
 .replaceAll("'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'",JSON.stringify(chrome))
 .replace(/from '\.\.\/\.\.\/skills\/productive-ui\/scripts\/([^']+)'/g,(_m,file)=>'from '+JSON.stringify(pathToFileURL(resolve(root,'skills/productive-ui/scripts',file)).href))
 .replace(/2472[0-4]/g,String(port));
const generated=resolve(base,'replay-'+spec.runner);await writeFile(generated,code);
await writeFile(resolve(out,'REPLAY.json'),JSON.stringify({scenario,originalRunner:relative(root,resolve(here,spec.runner)),generatedRunner:relative(root,generated),source:relative(root,base),outputRoot:relative(root,out),chrome,port,substitutions:['repository root','isolated source/output paths','browser executable','package import URLs','local port'],productSourceChanges:[]},null,2)+'\n');
console.log(JSON.stringify({scenario,generated,outputRoot:out,port}));
const status=await new Promise((done,fail)=>{const child=spawn(process.execPath,[generated,...spec.args],{cwd:root,stdio:'inherit'});child.once('error',fail);child.once('close',(code,signal)=>done({code,signal}))});
console.log(JSON.stringify({scenario,outputRoot:out,...status}));process.exitCode=status.code??1;
