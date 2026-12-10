export default async function(g){
 const names=['summarize-replay.mjs','steps/09-prepare-close.mjs','steps/10-final-checks.mjs'],syntax=[];
 for(const name of names){const r=await g.run('final-syntax-'+g.path.basename(name),g.node,['--check',g.path.join(g.docs,name)]);syntax.push({file:name,code:r.code});if(r.code)throw Error(r.output);}
 const check=await g.run('final-repository-check','python3',['scripts/check.py']);if(check.code)throw Error(check.output);
 const result={syntax,repositoryCheck:check.code,disk:g.checkDisk()};await g.fs.writeFile(g.path.join(g.evidence,'final-checks.json'),JSON.stringify(result,null,2));return result;
}
