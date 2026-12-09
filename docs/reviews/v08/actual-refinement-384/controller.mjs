import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import readline from 'node:readline';
import { spawn, execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import { promisify } from 'node:util';

const base='/home/nvidia/ping/productive-ui';
const art=path.join(base,'.artifacts/actual-refinement-384');
const docs=path.join(base,'docs/reviews/v08/actual-refinement-384');
const ev=path.join(base,'evidence/v08/actual-refinement-384');
for(const d of [art,docs,ev,path.join(ev,'screens'),path.join(ev,'downloads'),path.join(ev,'private'),path.join(docs,'steps')])await fs.mkdir(d,{recursive:true});
const R={fs,path,os,net,spawn,execFile:promisify(execFile),createRequire,base,art,docs,ev,children:new Map(),contexts:new Map(),servers:new Map(),events:[],counter:0};
R.event=async(o)=>{const v={time:new Date().toISOString(),...o};R.events.push(v);await fs.appendFile(path.join(ev,'lifecycle.jsonl'),JSON.stringify(v)+'\n');return v;};
R.spawn=async(name,argv,options={})=>{
  const logfile=path.join(ev,'private',name+'.log');
  const fh=await fs.open(logfile,'a');
  const p=spawn(argv[0],argv.slice(1),{...options,stdio:['ignore',fh.fd,fh.fd]});
  const item={name,p,argv,logfile,exit:null,wait:null};
  item.wait=new Promise(resolve=>{p.on('error',e=>{item.exit={error:String(e)};resolve(item.exit);});p.on('exit',(code,signal)=>{item.exit={code,signal};resolve(item.exit);});});
  R.children.set(name,item);await R.event({type:'spawn',name,pid:p.pid,argv});return {name,pid:p.pid,logfile};
};
R.stop=async(name,signal='SIGTERM')=>{
  const item=R.children.get(name);if(!item)return {name,unknown:true};
  if(!item.exit)item.p.kill(signal);
  const exit=await item.wait;
  await R.event({type:'exit',name,pid:item.p.pid,exit});return {name,pid:item.p.pid,exit};
};
R.copyTree=async(src,dst)=>{
 await fs.mkdir(dst,{recursive:true});
 for(const e of await fs.readdir(src,{withFileTypes:true})){
  const a=path.join(src,e.name),b=path.join(dst,e.name);
  if(e.isSymbolicLink()){const target=await fs.realpath(a);await fs.symlink(target,b);}
  else if(e.isDirectory())await R.copyTree(a,b);
  else await fs.copyFile(a,b);
 }
};
R.portOpen=async(port)=>new Promise(resolve=>{const s=net.connect({host:'127.0.0.1',port});s.on('connect',()=>{s.destroy();resolve(true);});s.on('error',()=>resolve(false));});
R.pidAlive=(pid)=>{try{process.kill(pid,0);return true;}catch{return false;}};
await R.event({type:'controller-start',pid:process.pid,node:process.version});
console.log(JSON.stringify({ready:true,pid:process.pid,node:process.version,art,docs,ev}));
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
for await(const line of rl){
 if(!line.trim())continue;
 let q;try{q=JSON.parse(line);}catch(e){console.log(JSON.stringify({parseError:String(e)}));continue;}
 const start=new Date().toISOString();R.counter++;
 const slug=String(q.id||R.counter).replace(/[^A-Za-z0-9_-]/g,'_');
 try{
  if(q.stop){
   await R.event({type:'controller-stop',pid:process.pid});
   console.log(JSON.stringify({id:q.id,closed:true}));rl.close();break;
  }
  await fs.writeFile(path.join(docs,'steps',String(R.counter).padStart(3,'0')+'-'+slug+'.js'),q.code+'\n');
  const result=await (new Function('R','return (async()=>{'+q.code+'})()'))(R);
  const receipt={id:q.id,start,finish:new Date().toISOString(),ok:true,result:result??null};
  await fs.appendFile(path.join(ev,'actions.jsonl'),JSON.stringify({...receipt,code:q.code})+'\n');
  console.log(JSON.stringify(receipt));
 }catch(e){
  const receipt={id:q.id,start,finish:new Date().toISOString(),ok:false,error:e.stack||String(e)};
  await fs.appendFile(path.join(ev,'actions.jsonl'),JSON.stringify({...receipt,code:q.code})+'\n');
  console.log(JSON.stringify(receipt));
 }
}
