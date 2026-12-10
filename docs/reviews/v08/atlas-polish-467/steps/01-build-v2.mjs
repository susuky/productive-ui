export default async function(g){
 const {fs,path}=g;g.checkDisk();const patch=JSON.parse(await fs.readFile(path.join(g.docs,'PREPARED-PATCH.json'),'utf8'));
 const baseline=path.join(g.root,patch.baseline),source=path.join(g.root,patch.destination),dist=path.join(g.artifacts,'dist'),skip=new Set(['node_modules','.git','dist','.DS_Store']);
 try{await fs.access(source);throw Error('Candidate source already exists');}catch(e){if(e.code!=='ENOENT')throw e;}
 await fs.mkdir(path.dirname(source),{recursive:true});await fs.cp(baseline,source,{recursive:true,verbatimSymlinks:true,filter:p=>!p.split(path.sep).some(part=>skip.has(part))});
 await fs.symlink(await fs.realpath(path.join(baseline,'node_modules')),path.join(source,'node_modules'),'dir');
 for(const f of patch.files){const target=path.join(source,f.path);let content=await fs.readFile(target,'utf8');for(const r of f.replacements){if(content.split(r.oldText).length!==2)throw Error('Expected one exact source match: '+r.oldText);content=content.replace(r.oldText,r.newText);}await fs.writeFile(target,content);}
 async function walk(dir,prefix=''){const out=[];for(const e of await fs.readdir(path.join(dir,prefix),{withFileTypes:true})){if(skip.has(e.name))continue;const r=path.join(prefix,e.name);if(e.isDirectory())out.push(...await walk(dir,r));else if(e.isFile())out.push(r);}return out.sort();}
 const oldFiles=await walk(baseline),newFiles=await walk(source),changes=[];for(const file of oldFiles){if(!(await fs.readFile(path.join(baseline,file))).equals(await fs.readFile(path.join(source,file))))changes.push(file);}
 const comparison={baseline:patch.baseline,candidate:patch.destination,originalFiles:oldFiles.length,candidateFiles:newFiles.length,sameFileList:JSON.stringify(oldFiles)===JSON.stringify(newFiles),changedFiles:changes,unchangedFiles:oldFiles.length-changes.length,comparison:'Complete source file lists and direct byte equality; no generated digests.'};
 if(!comparison.sameFileList||changes.length!==1||changes[0]!==patch.files[0].path)throw Error('Unexpected source delta '+JSON.stringify(comparison));
 await fs.writeFile(path.join(g.evidence,'source-comparison.json'),JSON.stringify(comparison,null,2));
 const build=await g.run('normal-build',g.node,['node_modules/vite/bin/vite.js','build','--config','apps/web/vite.config.ts'],source);if(build.code!==0)throw Error('Ordinary build failed: '+build.output);
 await fs.rename(path.join(source,'apps/web/dist'),dist);g.source=source;g.dist=dist;
 const receipt={...comparison,build:{exitCode:build.code,dist:path.relative(g.root,dist)},disk:g.checkDisk()};await fs.writeFile(path.join(g.evidence,'build-receipt.json'),JSON.stringify(receipt,null,2));return receipt;
}
