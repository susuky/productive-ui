import net from 'node:net';
export default async function(s){
 const states=[['main',s.context],['receiver',s.receiverContext],['independent',s.independentContext]];
 for(const [name,context]of states)await context.storageState({path:s.path.join(s.evidence,'final-'+name+'-browser-storage.json')});
 await s.browser.close();
 const alive=(pid)=>{try{process.kill(-pid,0);return true;}catch{return false;}};
 const signals=[];
 for(const c of [...s.children].reverse()){
  try{process.kill(-c.p.pid,'SIGTERM');signals.push({name:c.name,pid:c.p.pid,signal:'SIGTERM'});}catch{}
 }
 await s.delay(900);
 for(const c of s.children)if(alive(c.p.pid)){
  try{process.kill(-c.p.pid,'SIGKILL');signals.push({name:c.name,pid:c.p.pid,signal:'SIGKILL'});}catch{}
 }
 await s.delay(500);
 const portStatus=await Promise.all(Array.from({length:20},(_,i)=>29400+i).map(port=>new Promise(resolve=>{
  const socket=net.createConnection({host:'127.0.0.1',port});let done=false;
  const finish=status=>{if(done)return;done=true;socket.destroy();resolve({port,status});};
  socket.setTimeout(500,()=>finish('timeout'));
  socket.on('connect',()=>finish('listening'));
  socket.on('error',error=>finish(error.code==='ECONNREFUSED'?'closed':String(error.code)));
 })));
 let xSocketExists=true;try{await s.fs.stat('/tmp/.X11-unix/X431');}catch{ xSocketExists=false;}
 const remainingOwnedChrome=[];
 for(const id of await s.fs.readdir('/proc')){
  if(!/^\d+$/.test(id))continue;
  try{const cmd=await s.fs.readFile('/proc/'+id+'/cmdline','utf8');const env=await s.fs.readFile('/proc/'+id+'/environ','utf8');if(env.includes('DISPLAY=:431\0')&&/chrome/.test(cmd))remainingOwnedChrome.push(Number(id));}catch{}
 }
 const stats=await s.fs.statfs('/');
 const receipt={at:new Date().toISOString(),browserConnected:s.browser.isConnected(),remainingOwnedChrome,xSocketExists,signals,children:s.children.map(c=>({name:c.name,pid:c.p.pid,exitCode:c.p.exitCode,signalCode:c.p.signalCode,processGroupAlive:alive(c.p.pid)})),ports:portStatus,rootDiskUsedPercent:(stats.blocks-stats.bavail)/stats.blocks*100};
 await s.record('runtime-close-before-controller-exit.json',receipt);
 return receipt;
}
