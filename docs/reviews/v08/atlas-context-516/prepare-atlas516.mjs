import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const [product,baselineArg,destinationArg]=process.argv.slice(2);
if(product!=='atlas'||!baselineArg||!destinationArg)throw Error('Usage: node prepare-atlas516.mjs atlas COMPLETE_ATLAS514_SOURCE NEW_DESTINATION');
const here=path.dirname(fileURLToPath(import.meta.url)),map=JSON.parse(fs.readFileSync(path.join(here,'SOURCE-MAP.json'),'utf8')),source=map.sources.find(x=>x.name===product);
const baseline=path.resolve(baselineArg),destination=path.resolve(destinationArg);
if(!fs.statSync(baseline).isDirectory())throw Error('Complete baseline directory required');
if(fs.existsSync(destination)||destination.startsWith(baseline+path.sep))throw Error('Use a new destination outside the baseline');
if(!fs.statSync(path.join(baseline,'apps/web/public/exercise-media')).isDirectory())throw Error('Retain the baseline exercise-media link and its existing asset directory');
const excluded=new Set(['node_modules','dist','.git','.state','__pycache__']);
fs.cpSync(baseline,destination,{recursive:true,filter(from){return !path.relative(baseline,from).split(path.sep).some(x=>excluded.has(x))&&!from.endsWith('.pyc');}});
for(let i=0;i<source.changed.length;i++){
 const relative=source.changed[i],expected='docs/reviews/v08/atlas-context-516/public/atlas/'+relative;
 if(source.publicOwners[i]!==expected)throw Error('Unexpected public owner');
 const target=path.join(destination,relative);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(path.join(here,'public','atlas',relative),target);
}
console.log(JSON.stringify({candidate:516,product,sourceFiles:source.files,overlayFiles:source.changed,preservedAsset:'apps/web/public/exercise-media',dependenciesInstalled:false,buildRun:false}));
