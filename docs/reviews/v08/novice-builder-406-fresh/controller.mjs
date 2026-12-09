import fs from 'node:fs';
import path from 'node:path';
import cp from 'node:child_process';
import readline from 'node:readline';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const playwright=require('/home/nvidia/ping/kanso/node_modules/playwright');
const root='/home/nvidia/ping/productive-ui';
const s={root,dir:path.join(root,'.artifacts/novice-builder-406-fresh'),docs:path.join(root,'docs/reviews/v08/novice-builder-406-fresh'),evidence:path.join(root,'evidence/v08/novice-builder-406-fresh'),children:{},contexts:{}};
for(const dir of [s.dir,s.docs,s.evidence,path.join(s.evidence,'screens'),path.join(s.evidence,'natives'),path.join(s.evidence,'logs')])fs.mkdirSync(dir,{recursive:true});
s.event=(type,data={})=>fs.appendFileSync(path.join(s.evidence,'lifecycle.jsonl'),JSON.stringify({time:new Date().toISOString(),type,...data})+'\n');
s.spawn=(name,argv,env={})=>{const fd=fs.openSync(path.join(s.evidence,'logs',name+'.log'),'a');const child=cp.spawn(argv[0],argv.slice(1),{cwd:root,env:{...process.env,...env},stdio:['ignore',fd,fd]});fs.closeSync(fd);s.children[name]=child;s.event('spawn',{name,pid:child.pid,argv});child.on('exit',(code,signal)=>s.event('exit',{name,pid:child.pid,code,signal}));return child.pid;};
s.stop=async(name)=>{const child=s.children[name];if(!child)return {name,missing:true};if(child.exitCode!==null||child.signalCode!==null)return{name,pid:child.pid,code:child.exitCode,signal:child.signalCode};const result=new Promise(resolve=>child.once('exit',(code,signal)=>resolve({name,pid:child.pid,code,signal})));child.kill('SIGTERM');return await result;};
s.disk=()=>{const d=fs.statfsSync('/');return {usedPercent:Number(((1-d.bavail/d.blocks)*100).toFixed(2)),availableGB:Number((d.bavail*d.bsize/1e9).toFixed(2))};};
const run=new Function('s','fs','path','cp','playwright','code','return (async()=>{return await eval(code)})()');
const input=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
console.log(JSON.stringify({ready:true,pid:process.pid,disk:s.disk()}));
for await(const line of input){if(!line.trim())continue;let message;try{message=JSON.parse(line);s.event('command',{id:message.id});const result=await run(s,fs,path,cp,playwright,message.code);console.log(JSON.stringify({id:message.id,ok:true,result:result??null}));}catch(error){s.event('command-error',{id:message?.id,error:String(error),stack:error.stack});console.log(JSON.stringify({id:message?.id,ok:false,error:String(error),stack:error.stack}));}}
