import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const here=fileURLToPath(new URL('.',import.meta.url));
const [afterArg,variant='b']=process.argv.slice(2);
if(!afterArg||!['a','b'].includes(variant))throw Error('Usage: node prepare-atlas463.mjs EXTRACTED_AFTER_DIRECTORY [a|b]');
const after=path.resolve(afterArg);
const base=spawnSync(process.execPath,[path.join(here,'prepare-atlas.mjs'),after,'447'],{stdio:'inherit'});
if(base.status!==0)process.exit(base.status||1);
const manifest=JSON.parse(fs.readFileSync(path.join(here,'ATLAS463-PUBLIC-SOURCE.json'),'utf8'));
const layer=manifest.layers.find(value=>value.variant===variant);
for(const item of layer.files){
  const origin=path.join(here,'public-sources','atlas463-'+variant,item.file);
  const target=path.join(after,'atlas-source',item.file);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.copyFileSync(origin,target);
}
console.log(JSON.stringify({release:'463-'+variant,after,overlayFiles:layer.files.length,base:'447'}));
