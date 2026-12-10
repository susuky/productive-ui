import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url));
const [afterArg,release='457-a']=process.argv.slice(2);
if(!afterArg||!['447','457-a','457-b'].includes(release))throw Error('Usage: node prepare-atlas.mjs EXTRACTED_AFTER_DIRECTORY [447|457-a|457-b]');
const after=path.resolve(afterArg);
const result=spawnSync(process.execPath,[path.resolve(here,'../../actual-refinement-437/prepare-portable.mjs'),after],{stdio:'inherit'});
if(result.status!==0)process.exit(result.status||1);
const layers=['atlas447',...(release==='447'?[]:['atlas'+release])];
const manifest=JSON.parse(fs.readFileSync(path.join(here,'PUBLIC-SOURCE-LAYERS.json'),'utf8'));
for(const name of layers){const layer=manifest.layers.find(v=>v.id===name); for(const relative of layer.copy){const target=path.join(after,'atlas-source',relative); fs.mkdirSync(path.dirname(target),{recursive:true}); fs.copyFileSync(path.join(here,'public-sources',name,relative),target);}}
fs.mkdirSync(path.join(after,'review-tools'),{recursive:true});
fs.copyFileSync(path.join(here,'launch-atlas.py'),path.join(after,'review-tools/launch-atlas.py'));
console.log(JSON.stringify({release,after,layers}));
