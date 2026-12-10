export default async g=>{
 const scorePath=g.path.join(g.docs,'score.json');const score=JSON.parse(await g.fs.readFile(scorePath,'utf8'));score.sealedAt='2026-12-10T00:20:50.127Z';await g.fs.writeFile(scorePath,JSON.stringify(score,null,2)+'\n');
 const inspect=()=>g.execFileSync('ps',['-eo','pid=,ppid=,stat=,comm='],{encoding:'utf8'}).trim().split('\n').map(l=>{const [pid,ppid,stat,...name]=l.trim().split(/\s+/);return {pid:Number(pid),ppid:Number(ppid),stat,comm:name.join(' ')};});
 const originalClose=g.close;
 g.close=async()=>{
   const ps=inspect(),owned=new Set([process.pid]);let changed=true;while(changed){changed=false;for(const p of ps)if(owned.has(p.ppid)&&!owned.has(p.pid)){owned.add(p.pid);changed=true;}}
   owned.delete(process.pid);const before=ps.filter(p=>owned.has(p.pid)&&p.comm!=='ps');
   await originalClose();await new Promise(r=>setTimeout(r,300));
   let remaining=inspect().filter(p=>owned.has(p.pid)&&!p.stat.startsWith('Z')&&p.comm!=='ps');const signalled=[];
   for(const p of remaining){process.kill(p.pid,'SIGTERM');signalled.push({pid:p.pid,comm:p.comm,signal:'SIGTERM'});}
   if(remaining.length)await new Promise(r=>setTimeout(r,1000));
   remaining=inspect().filter(p=>owned.has(p.pid)&&!p.stat.startsWith('Z')&&p.comm!=='ps');
   for(const p of remaining){process.kill(p.pid,'SIGKILL');signalled.push({pid:p.pid,comm:p.comm,signal:'SIGKILL'});}
   if(remaining.length)await new Promise(r=>setTimeout(r,200));
   const after=inspect().filter(p=>owned.has(p.pid)&&!p.stat.startsWith('Z')&&p.comm!=='ps');
   const closure={time:new Date().toISOString(),controllerPid:process.pid,before,signalled,remainingLiveOwned:after,children:g.children.map(i=>({name:i.name,pid:i.p.pid,exitCode:i.p.exitCode,signal:i.p.signalCode})),browsers:g.contexts.map(i=>i.name)};
   await g.fs.writeFile(g.path.join(g.evidence,'closure.json'),JSON.stringify(closure,null,2));await g.log('owned-closure-confirmed',closure);
 };
 return {productSealed:true,score:score.weightedScore,remainingAction:'close controller'};
};