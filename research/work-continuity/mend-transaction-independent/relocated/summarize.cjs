const fs=require('node:fs'),path=require('node:path');
function summarize(out,groups){
 const read=f=>JSON.parse(fs.readFileSync(path.join(out,f)));
 const g=groups.map(n=>read(n+'.json'));
 const sets=g.map(i=>({name:i.group,cases:i.cases.length,passed:i.cases.filter(c=>c.pass).length,checks:i.cases.reduce((a,c)=>a+c.checks,0),downloads:i.cases.reduce((a,c)=>a+c.downloads,0),screenshots:i.cases.reduce((a,c)=>a+c.images,0)}));
 const cases=g.flatMap(x=>x.cases),failed=cases.filter(c=>!c.pass);
 const runs=cases.map(c=>read(c.name+'/checks.json'));
 const order={};
 for(const key of ['same-mouse','same-enter','different','assign','undo','import']){
 const xs=runs.filter(t=>t.name.startsWith(key));if(!xs.length)continue;
 const y={counts:{},maxDriverStartDeltaMs:0};
 for(const t of xs){y.counts[t.order]=(y.counts[t.order]||0)+1;const a=t.actions[0];if(a?.A&&a?.B)y.maxDriverStartDeltaMs=Math.max(y.maxDriverStartDeltaMs,Math.abs(a.A.start-a.B.start))}
 order[key]=y;
 }
 return {ref:g[0].ref,chromium:g[0].chromium,pass:failed.length===0,total:cases.length,passed:cases.length-failed.length,checks:sets.reduce((a,c)=>a+c.checks,0),downloads:sets.reduce((a,c)=>a+c.downloads,0),screenshots:sets.reduce((a,c)=>a+c.screenshots,0),sets,order,failed}
}
module.exports=summarize;
