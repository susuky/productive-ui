
const checks=await Promise.all([
 run('node',['--check',path.join(sourceAfter,'app.js')],'validation-app-syntax'),
 run('node',['--check',path.join(sourceAfter,'sw.js')],'validation-sw-syntax'),
 run('node',['--check',path.join(root,'docs/reviews/v08/actual-refinement-423/controller.mjs')],'validation-controller-syntax'),
 run('python3',['scripts/check.py'],'validation-project-check')
]);
const s=fs.statfsSync(root);
const result={at:new Date().toISOString(),checks:checks.map(c=>({command:c.command,args:c.args,exitCode:c.exitCode,output:c.output})),disk:{usedPercent:(1-Number(s.bavail)/Number(s.blocks))*100,availableBytes:Number(s.bavail)*Number(s.bsize)},sourceFiles:['index.html','app.js','style.css','sw.js','fonts/manrope-latin.woff2','fonts/Manrope-OFL.txt'].map(file=>({file,bytes:fs.statSync(path.join(sourceAfter,file)).size})),nativeFinal:final423Path};
fs.writeFileSync(path.join(evidence,'08-final-validation.json'),JSON.stringify(result,null,2));
return {...result,checks:result.checks.map(c=>({...c,output:c.output.slice(-2200)}))};
