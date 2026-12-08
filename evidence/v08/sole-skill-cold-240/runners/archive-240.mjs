import {cp,mkdir,readdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,relative} from 'node:path';
const root='/home/nvidia/ping/productive-ui',base=resolve(root,'.artifacts/sole-skill-cold-240'),out=resolve(root,'evidence/v08/sole-skill-cold-240');
const source=resolve(out,'source'),runners=resolve(out,'runners');await mkdir(source,{recursive:true});await mkdir(runners,{recursive:true});
async function files(dir){const all=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=resolve(dir,e.name);if(e.isDirectory())all.push(...await files(p));else if(e.isFile())all.push(p)}return all}
const copied=[];
async function copyChecked(from,to){await cp(from,to,{recursive:true});const list=(await import('node:fs/promises')).stat;const targets=(await list(from)).isDirectory()?await files(from):[from];for(const p of targets){const dest=targets.length===1&&p===from?to:resolve(to,relative(from,p));const a=await readFile(p),b=await readFile(dest);if(!a.equals(b))throw new Error('Byte mismatch: '+p);copied.push({source:relative(root,p),archive:relative(root,dest),bytes:a.length})}}
for(const name of ['v1','v2','v3','v4','brand','watch-probe','fixture.json','design.intent.json','exploration.html'])await copyChecked(resolve(base,name),resolve(source,name));
await copyChecked(resolve(root,'docs/reviews/v08/sole-skill-cold-240/INPUTS.json'),resolve(source,'INPUTS.json'));
for(const e of await readdir(base,{withFileTypes:true}))if(e.isFile()&&e.name.endsWith('.mjs'))await copyChecked(resolve(base,e.name),resolve(runners,e.name));
await writeFile(resolve(out,'SOURCE-INVENTORY.json'),JSON.stringify({sourceDirectory:relative(root,source),runnerDirectory:relative(root,runners),comparison:'Every copied file compared directly with its source bytes; no checksum was created.',files:copied},null,2)+'\n');
console.log(JSON.stringify({source,runners,files:copied.length,allBytesEqual:true}));
