export default async function(g){
 const counted=await g.run('count-records',g.node,[g.path.join(g.docs,'count-records.mjs')]);
 const entries=(await g.fs.readdir(g.docs)).filter(n=>n.endsWith('.mjs')).map(n=>g.path.join(g.docs,n));
 entries.push(...(await g.fs.readdir(g.path.join(g.docs,'steps'))).filter(n=>n.endsWith('.mjs')).map(n=>g.path.join(g.docs,'steps',n)));
 const syntax=[];for(const file of entries){const r=await g.run('syntax-'+g.path.basename(file),g.node,['--check',file]);syntax.push({file:g.path.relative(g.root,file),code:r.code});if(r.code!==0)throw Error(r.output);}
 const check=await g.run('repository-check','python3',['scripts/check.py']);if(counted.code||check.code)throw Error('Repository/count check failed');
 return {counted:counted.code,repositoryCheck:check.code,syntax,disk:g.checkDisk()};
}
