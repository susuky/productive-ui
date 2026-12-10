export async function rebuildPortable428(){
 const relativeFiles=['apps/web/src/pages/Journal.css','apps/web/src/pages/Journal.tsx','apps/web/src/components/SetLogger.tsx','apps/web/src/components/TrainingIdentity.css'];
 const overlay=path.join(root,'docs/reviews/v08/actual-refinement-428/candidate');
 const original=path.join(root,'.artifacts/actual-refinement-428/after/atlas-source');
 for(const relative of relativeFiles){const to=path.join(overlay,relative);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(original,relative),to);}
 const previous=path.join(root,'.artifacts/actual-refinement-414/portable/atlas-refinement-369');
 const destination=path.join(A,'portable/atlas-refinement-369');
 const after=path.join(destination,'after');
 fs.mkdirSync(after,{recursive:true});
 for(const name of ['atlas-source','atlas-public-small']){
  fs.cpSync(path.join(previous,'after',name),path.join(after,name),{recursive:true,dereference:false,filter:from=>!['node_modules','.git','.cache','dist'].includes(path.basename(from))});
 }
 const dependency=path.join(after,'atlas-source/node_modules');
 if(!fs.existsSync(dependency))fs.symlinkSync(fs.realpathSync(path.join(previous,'after/atlas-source/node_modules')),dependency,'dir');
 const media=path.join(destination,'atlas-media');
 if(!fs.existsSync(media))fs.symlinkSync(fs.realpathSync(path.join(previous,'atlas-media')),media,'dir');
 const prepare=await run('06-prepare-portable428','node',['docs/reviews/v08/actual-refinement-428/prepare-portable.mjs',after]);
 if(prepare.code!==0)throw new Error('Portable preparation failed');
 const sourceFiles=relativeFiles.map(relative=>({relative,bytes:fs.statSync(path.join(original,relative)).size,completeValueEqual:fs.readFileSync(path.join(original,relative)).equals(fs.readFileSync(path.join(after,'atlas-source',relative)))}));
 if(sourceFiles.some(file=>!file.completeValueEqual))throw new Error('Published source overlay differs from reviewed source');
 save('06-portable-source.json',{sourceBase:'Previously independently extracted and reconstructed complete414 source; all published source layers reapplied',after,sourceFiles,prepare});
 const build=await run('07-build-portable428','node',['build.mjs'],{cwd:after});
 const types=build.code===0?await run('08-types-portable428','node',['atlas-source/node_modules/typescript/bin/tsc','--noEmit','--project','atlas-source/tsconfig.json'],{cwd:after}):null;
 const result={after,prepare,sourceFiles,build,types};save('08-portable428-result.json',result);
 return result;
}
