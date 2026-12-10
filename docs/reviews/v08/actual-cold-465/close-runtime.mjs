export async function run(s){
 const ps=async()=>{const raw=(await s.execFile('ps',['-eo','pid=,ppid=,stat=,args='])).stdout;return raw.trim().split('\n').map(l=>{const m=l.trim().match(/^(\d+)\s+(\d+)\s+(\S+)\s+(.*)$/);return m?{pid:+m[1],ppid:+m[2],state:m[3],args:m[4]}:null;}).filter(Boolean);};
 const initial=await ps();const ids=new Set([process.pid]);let more=true;while(more){more=false;for(const p of initial)if(ids.has(p.ppid)&&!ids.has(p.pid)){ids.add(p.pid);more=true;}}
 const owned=initial.filter(p=>ids.has(p.pid)&&p.pid!==process.pid&&!p.args.startsWith('ps '));
 s.cleanup=async()=>{
  if(s.browser){await s.browser.close();s.browser=null;}
  for(const {p}of [...s.children].reverse())if(p.exitCode===null&&p.signalCode===null)p.kill('SIGTERM');
  for(let i=0;i<30&&s.children.some(({p})=>p.exitCode===null&&p.signalCode===null);i++)await new Promise(r=>setTimeout(r,100));
  for(const {p}of s.children)if(p.exitCode===null&&p.signalCode===null)p.kill('SIGKILL');
  await new Promise(r=>setTimeout(r,700));
  const after=await ps(),remaining=after.filter(p=>owned.some(x=>x.pid===p.pid)&&!p.state.startsWith('Z'));
  const ports=[];for(let port=30320;port<=30339;port++){const open=await new Promise(r=>{const c=s.net.createConnection({host:'127.0.0.1',port});c.once('connect',()=>{c.destroy();r(true);});c.once('error',()=>r(false));c.setTimeout(300,()=>{c.destroy();r(false);});});ports.push({port,open});}
  let socket=false;try{await s.fs.access('/tmp/.X11-unix/X465');socket=true;}catch{}
  const stat=await s.fs.statfs(s.root),used=stat.blocks-stat.bfree;const diskPercent=100*used/(used+stat.bavail);
  const result={browserClosed:true,ownedProcessesBefore:owned.map(({pid,ppid,state})=>({pid,ppid,state})),remainingOwnedProcesses:remaining.map(({pid,ppid,state})=>({pid,ppid,state})),children:s.children.map(({name,p})=>({name,pid:p.pid,exitCode:p.exitCode,signal:p.signalCode})),ports,displaySocketExists:socket,diskPercent,controllerPid:process.pid};
  await s.fs.writeFile(s.path.join(s.base,'controller-close.json'),JSON.stringify(result,null,2));s.out(result);
 };
 s.out({cleanupPrepared:true,ownedCount:owned.length});
}
