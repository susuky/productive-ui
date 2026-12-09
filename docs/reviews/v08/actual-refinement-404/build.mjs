import fs from 'node:fs';
import path from 'node:path';
const root='/home/nvidia/ping/productive-ui';
const base=path.join(root,'.artifacts/actual-refinement-396/after/atlas-source');
const originalDist=path.join(root,'.artifacts/actual-refinement-396/after/atlas-dist');
const changed=path.join(root,'docs/reviews/v08/actual-refinement-404/candidate');
const output=path.join(root,'.artifacts/actual-refinement-404/atlas-dist');
const { build }=await import(path.join(base,'node_modules/vite/dist/node/index.js'));
const { default: config }=await import(path.join(base,'apps/web/vite.config.ts'));
const { offlineWorkerSource }=await import(path.join(base,'scripts/offline-worker.ts'));
const overlay={name:'review-404-source-overlay',enforce:'pre',resolveId(source,importer){
  if(!importer||!source.startsWith('.'))return null;
  const origin=importer.split('?')[0];
  const candidate=path.resolve(path.dirname(origin),source);
  const relative=path.relative(base,candidate);
  if(!relative.startsWith('..')&&fs.existsSync(path.join(changed,relative)))return candidate;
  return null;
},load(id){
  const relative=path.relative(base,id.split('?')[0]);
  const file=path.join(changed,relative);
  if(!relative.startsWith('..')&&fs.existsSync(file)&&fs.statSync(file).isFile())return fs.readFileSync(file,'utf8');
}};
await build({...config,configFile:false,plugins:[overlay,...config.plugins],publicDir:false,build:{...config.build,outDir:output,emptyOutDir:true}});
for(const entry of fs.readdirSync(originalDist,{withFileTypes:true})){
  if(['index.html','assets','sw.js','third-party-notices'].includes(entry.name))continue;
  const target=path.join(output,entry.name);
  if(!fs.existsSync(target))fs.symlinkSync(path.join(originalDist,entry.name),target,entry.isDirectory()?'dir':'file');
}
const walk=(directory,prefix='')=>fs.readdirSync(directory,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(path.join(directory,entry.name),prefix+'/'+entry.name):[prefix+'/'+entry.name]);
const staticFiles=walk(originalDist).filter(file=>!file.startsWith('/assets/')&&!['/index.html','/sw.js'].includes(file));
const files=[...new Set(['/index.html',...staticFiles,...walk(path.join(output,'assets'),'/assets')])];
fs.writeFileSync(path.join(output,'sw.js'),offlineWorkerSource(files,'atlas-review-404-'+Date.now()));
console.log(JSON.stringify({built:true,output,sourceFiles:walk(changed).length,offlineFiles:files.length}));
