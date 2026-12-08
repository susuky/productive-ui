import {cp,mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const root=process.cwd(),old=resolve(root,'evidence/v08/sole-skill-cold-240/source'),base=resolve(root,'.artifacts/borrowed-evolution-243');
await mkdir(base,{recursive:true});
for(const name of ['brand','fixture.json','INPUTS.json','design.intent.json'])await cp(resolve(old,name),resolve(base,name),{recursive:true});
await cp(resolve(old,'v4'),resolve(base,'baseline'),{recursive:true});
const files=['index.html','style.css','app.js','sw.js'];for(const file of files){if(!(await readFile(resolve(old,'v4',file))).equals(await readFile(resolve(base,'baseline',file))))throw new Error('Baseline mismatch: '+file)}
console.log(JSON.stringify({baseline:resolve(base,'baseline'),files:files.length,baselineBytesEqual:true,fixture:resolve(base,'fixture.json')}));
