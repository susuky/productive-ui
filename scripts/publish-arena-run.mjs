import {readFile,writeFile,mkdir,cp,readdir,access} from 'node:fs/promises';
import {resolve,dirname,join,relative,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const args=process.argv.slice(2),index=args.indexOf('--report');
if(index<0||!args[index+1])throw new Error('Usage: node scripts/publish-arena-run.mjs --report .artifacts/arena/evaluations/ID/runs/ID.json');
const input=resolve(root,args[index+1]),raw=await readFile(input,'utf8'),run=JSON.parse(raw);
const out=join(root,'docs/arena'),evaluation=dirname(dirname(input));
const target=join(out,'runs',run.id+'.json');
try{await access(target);throw new Error('This public run already exists. Preserve it and publish a new replay ID.')}catch(e){if(e.code!=='ENOENT')throw e}
if(!/^[a-z0-9][a-z0-9._-]*$/i.test(run.id)||!Array.isArray(run.checks)||!run.generatedAt)throw new Error('Supply an existing observed evaluation.');
const copy=async(from,to)=>{await mkdir(dirname(to),{recursive:true});await cp(from,to,{recursive:true})};
for(const paths of [Object.values(run.screenshots||{}),Object.values(run.activeScreenshots||{}),(run.observations?.downloads||[]).map(x=>x.path)]){
 for(const file of paths)await copy(join(evaluation,file),join(out,file));
}
await copy(input,join(out,'original-runs',run.id+'.json'));
const originalCandidate=run.candidate;
if(run.replayOf){
 const original=JSON.parse(await readFile(join(out,'runs',run.replayOf+'.json'),'utf8'));
 run.source=original.source;run.sourceFiles=original.sourceFiles;run.candidate=original.candidate;
 run.runNotes=original.runNotes;
}else{
 const source=resolve(root,run.candidate),destination=join(out,'candidates',run.id);
 await mkdir(dirname(destination),{recursive:true});
 await cp(source,destination,{recursive:true,filter:path=>!relative(source,path).split(sep).some(part=>part==='node_modules'||part.startsWith('.'))});
 run.sourceFiles=[];
 const list=async(dir,prefix='')=>{for(const ent of await readdir(dir,{withFileTypes:true})){
  if(ent.isDirectory())await list(join(dir,ent.name),prefix+ent.name+'/');
  else if(ent.isFile())run.sourceFiles.push(prefix+ent.name);
 }};
 await list(destination);
 run.candidate=relative(root,destination);
 run.source='candidates/'+run.id+'/'+(run.entry||'index.html');
 await access(join(out,run.source));
 for(const name of ['builder-report.md','builder.md']){
  const notes=join(dirname(source),name);
  try{await access(notes);run.runNotes='generation/'+run.id+'.md';await copy(notes,join(out,run.runNotes));break}catch(e){if(e.code!=='ENOENT')throw e}
 }
}
run.published=true;
run.publication={publishedAt:new Date().toISOString(),originalReport:'original-runs/'+run.id+'.json',originalCandidate,method:'Copied the frozen first observation and source. No evaluation or generation was repeated during publication.'};
await mkdir(dirname(target),{recursive:true});
await writeFile(target,JSON.stringify(run,null,2)+'\n');
const all=[];
for(const file of await readdir(join(out,'runs'))){if(file.endsWith('.json')){const r=JSON.parse(await readFile(join(out,'runs',file),'utf8'));if(r.published)all.push(r)}}
all.sort((a,b)=>a.id.localeCompare(b.id));
await writeFile(join(out,'data.js'),'window.ARENA_RESULTS = '+JSON.stringify(all).replace(/<\/script/gi,'<\\/script')+';\n');
console.log(JSON.stringify({id:run.id,summary:run.summary,sourceFiles:run.sourceFiles.length,originalReport:run.publication.originalReport}));
