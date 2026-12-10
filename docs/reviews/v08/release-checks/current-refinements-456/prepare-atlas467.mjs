import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const here=fileURLToPath(new URL('.',import.meta.url));
const [afterArg]=process.argv.slice(2);
if(!afterArg)throw Error('Usage: node prepare-atlas467.mjs EXTRACTED_AFTER_DIRECTORY');
const manifest=JSON.parse(fs.readFileSync(path.join(here,'ATLAS467-PUBLIC-SOURCE.json'),'utf8'));
const after=path.resolve(afterArg);
const base=spawnSync(process.execPath,[path.join(here,'prepare-atlas463.mjs'),after,'b'],{stdio:'inherit'});
if(base.status!==0)process.exit(base.status||1);
for(const item of manifest.files){
  const origin=path.resolve(here,'../../../../..',item.path);
  const target=path.join(after,'atlas-source',item.file);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.copyFileSync(origin,target);
}
console.log(JSON.stringify({release:'467',after,overlayFiles:manifest.files.length,base:'463-b-v5'}));
