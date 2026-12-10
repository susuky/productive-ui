export default async function(g){
 const originalClose=g.close;
 const rows=()=>g.execFileSync('ps',['-eo','pid=,ppid=,stat='],{encoding:'utf8'}).trim().split('\n').map(line=>{const [pid,parent,state]=line.trim().split(/\s+/);return {pid:Number(pid),parent:Number(parent),state};});
 g.close=async()=>{
  const before=rows(),owned=new Set([process.pid]);let added=true;while(added){added=false;for(const r of before)if(owned.has(r.parent)&&!owned.has(r.pid)){owned.add(r.pid);added=true;}}
  await originalClose();
  const liveOwnedDescendants=rows().filter(r=>r.pid!==process.pid&&owned.has(r.pid)&&!r.state.startsWith('Z')).map(r=>r.pid);
  const port=await new Promise(resolve=>{const socket=g.net.createConnection({host:'127.0.0.1',port:30469});socket.once('connect',()=>{socket.destroy();resolve('listening');});socket.once('error',e=>resolve(e.code==='ECONNREFUSED'?'closed':e.code));});
  let xDisplayPresent=true;try{await g.fs.access('/tmp/.X11-unix/X469');}catch(e){if(e.code==='ENOENT')xDisplayPresent=false;else throw e;}
  const result={mode:process.env.LEARNING469_MODE,port:30469,portState:port,display:':469',xDisplayPresent,browserConnected:!!g.browser?.isConnected(),liveOwnedDescendants,disk:g.checkDisk()};
  await g.fs.writeFile(g.path.join(g.evidence,'owned-closure.json'),JSON.stringify(result,null,2));
  if(port!=='closed'||xDisplayPresent||result.browserConnected||liveOwnedDescendants.length)throw Error('An owned runtime resource remains open');
  await g.log('owned-closure',result);
  if(process.env.LEARNING469_MODE==='after')await import('../summarize-replay.mjs');
 };
 return {closureCheckInstalled:true,port:30469,display:':469'};
}
