export default async function(g){
 const {fs,path}=g,oldClose=g.close;
 const output=g.execFileSync('ps',['-eo','pid=,ppid=,args='],{encoding:'utf8'}),processes=output.split('\n').map(l=>{const m=l.trim().match(/^(\d+)\s+(\d+)\s+(.*)$/);return m?{pid:Number(m[1]),ppid:Number(m[2]),args:m[3]}:null;}).filter(Boolean),owned=new Set([process.pid]);let grew=true;while(grew){grew=false;for(const p of processes)if(owned.has(p.ppid)&&!owned.has(p.pid)){owned.add(p.pid);grew=true;}}
 g.close=async()=>{await oldClose();const alive=[];for(const pid of owned){if(pid===process.pid)continue;try{process.kill(pid,0);alive.push(pid);}catch{}}
  const busy=[];for(let port=30360;port<30380;port++){try{await g.portFree(port);}catch{busy.push(port);}}
  let socket=false;try{await fs.access('/tmp/.X11-unix/X467');socket=true;}catch{}
  const receipt={browserConnected:g.browser?.isConnected()||false,ownedDescendantsAtClose:owned.size-1,ownedDescendantsRemaining:alive,portsChecked:[30360,30379],busyPorts:busy,x467Socket:socket,disk:g.checkDisk(),children:g.children.map(x=>({name:x.name,pid:x.p.pid,exitCode:x.p.exitCode,signal:x.p.signalCode}))};await fs.writeFile(path.join(g.evidence,'closure-resources.json'),JSON.stringify(receipt,null,2));await g.log('resource-closure',receipt);
 };
 return{closePrepared:true,ownedDescendants:owned.size-1};
}
