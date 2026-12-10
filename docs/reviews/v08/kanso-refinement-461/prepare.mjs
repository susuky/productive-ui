export default async function(s){
 await s.disk();
 const native=s.path.join(s.root,'.artifacts/ordinary-refinement-443/handoff/natives/76-v4-native-complete.zip');
 await s.fs.copyFile(native,s.path.join(s.evidence,'input-complete-workspace.zip'));
 try{await s.fs.stat(s.source);throw Error('Working source exists; inspect it before preparing again');}catch(e){if(e.code!=='ENOENT')throw e;}
 await s.fs.cp(s.baselineSource,s.source,{recursive:true,dereference:false,filter:from=>!s.path.relative(s.baselineSource,from).split(s.path.sep).some(x=>['node_modules','.git','dist'].includes(x))});
 const modules=await s.fs.realpath(s.path.join(s.baselineSource,'node_modules'));
 await s.fs.symlink(modules,s.path.join(s.source,'node_modules'));
 await s.record('preparation.json',{baselineSource:s.baselineSource,baselineDist:s.baselineDist,workingSource:s.source,nativeInput:native,authority:'Targeted author refinement of sealed reviewer 458 findings; original 443 source and review remain frozen.',disk:await s.disk()});
}