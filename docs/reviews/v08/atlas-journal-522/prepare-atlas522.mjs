import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const [kind,baseline,destination]=process.argv.slice(2);
if(kind!=='atlas'||!baseline||!destination)throw Error('Use: atlas COMPLETE_ATLAS520_SOURCE NEW_DESTINATION');
const root=path.dirname(fileURLToPath(import.meta.url));
const map=JSON.parse(await fs.readFile(path.join(root,'SOURCE-MAP.json'),'utf8')).sources[0];
try{await fs.access(destination);throw Error('Destination already exists');}catch(e){if(e.code!=='ENOENT')throw e;}
const excluded=new Set(['node_modules','dist','.git','.state','__pycache__']);
await fs.cp(baseline,destination,{recursive:true,verbatimSymlinks:true,filter:from=>!path.relative(baseline,from).split(path.sep).some(x=>excluded.has(x))&&!from.endsWith('.pyc')});
for(const file of map.changed){const target=path.join(destination,file);await fs.mkdir(path.dirname(target),{recursive:true});await fs.copyFile(path.join(root,'public/atlas',file),target);}
console.log(JSON.stringify({candidate:522,owners:map.changed.length,destination}));
