import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url));
const after=process.argv[2]&&path.resolve(process.argv[2]);
if(!after)throw new Error('Usage: node prepare-portable.mjs <owned-extracted-after-directory>');
const preceding=fileURLToPath(new URL('../actual-refinement-408/prepare-portable.mjs',import.meta.url));
const result=spawnSync(process.execPath,[preceding,after],{stdio:'inherit'});
if(result.status!==0)process.exit(result.status||1);
const source=path.join(after,'atlas-source');
for(const layer of ['candidate-shared','candidate']){
 fs.cpSync(path.join(here,layer),source,{recursive:true,force:true,dereference:true});
 const publicAssets=path.join(here,layer,'apps/web/public');
 if(fs.existsSync(publicAssets))fs.cpSync(publicAssets,path.join(after,'atlas-public-small'),{recursive:true,force:true,dereference:true});
 console.log('Applied complete 414 '+layer+' source');
}
console.log('Build from '+after+' with node build.mjs');
