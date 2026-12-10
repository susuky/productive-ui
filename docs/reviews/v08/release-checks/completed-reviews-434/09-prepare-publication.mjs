export async function preparePublication(){
 const scopes=JSON.parse(fs.readFileSync(path.join(R,'STAGE-SCOPE.json'),'utf8'));
 const fileList=[];
 const walk=p=>{const full=path.join(root,p),stat=fs.lstatSync(full);if(stat.isDirectory()){for(const name of fs.readdirSync(full))walk(p+'/'+name);}else fileList.push({path:p,bytes:stat.size,symlink:stat.isSymbolicLink()});};
 for(const p of scopes)walk(p);
 const groups=scopes.map(p=>{const rows=fileList.filter(x=>x.path===p||x.path.startsWith(p+'/'));return {path:p,files:rows.length,bytes:rows.reduce((sum,x)=>sum+x.bytes,0)};});
 const oversized=fileList.filter(x=>x.bytes>=100*1024*1024);
 save('24-scoped-publication-files.json',{observedAt:new Date().toISOString(),scopes,files:fileList,groups,oversized});
 const finalBuild=JSON.parse(fs.readFileSync(path.join(E,'22-pages-final-build.log'),'utf8'));
 save('24-pages-build-summary.json',Object.fromEntries(Object.entries(finalBuild).filter(([key])=>!Array.isArray(finalBuild[key])||key==='indexablePages')));
 return {scopes:scopes.length,files:fileList.length,bytes:fileList.reduce((s,x)=>s+x.bytes,0),oversized,symlinks:fileList.filter(x=>x.symlink),groups,largest:fileList.toSorted((a,b)=>b.bytes-a.bytes).slice(0,8),buildSummaryKeys:Object.keys(finalBuild)};
}
