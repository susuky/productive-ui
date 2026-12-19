#!/usr/bin/env node
import {watch} from 'node:fs';
import {readdir,stat} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';

const args=process.argv.slice(2), paths=[], auditArgs=[];
const usage='node watch-interface.mjs URL --watch SOURCE_PATH [--watch ANOTHER_PATH] [audit-page options, including --axe --ready SELECTOR --out FILE]';
for(let i=0;i<args.length;i++){
  if(args[i]==='--help'){console.log(usage);process.exit(0);}
  if(args[i]==='--watch'){
    if(!args[i+1]||args[i+1].startsWith('--'))throw new Error('--watch needs a source file or directory.');
    paths.push(resolve(args[++i]));
  }else auditArgs.push(args[i]);
}
if(!paths.length||!auditArgs.length)throw new Error(usage);
const script=fileURLToPath(new URL('./audit-page.mjs',import.meta.url));
const watchers=[], pending=new Set();
let timer, active, stopping=false, exitStatus=0, run=0;
const emit=record=>process.stdout.write(JSON.stringify(record)+'\n');
function finish(){
  if(stopping&&!active)process.exit(exitStatus);
}
function launch(){
  timer=undefined;
  if(stopping||active)return;
  const changed=[...pending];pending.clear();
  const current=++run,startedAt=new Date().toISOString();
  emit({event:'audit-start',run:current,changed,startedAt});
  active=spawn(process.execPath,[script,...auditArgs],{cwd:process.cwd(),stdio:['ignore','inherit','inherit']});
  active.once('error',error=>emit({event:'execution-error',run:current,message:error.message}));
  active.once('close',(exitCode,signal)=>{
    active=undefined;
    emit({event:'audit-complete',run:current,exitCode,signal,completedAt:new Date().toISOString()});
    if(stopping){finish();return;}
    if(pending.size)timer=setTimeout(launch,200);
  });
}
function changed(path,name){
  pending.add(name?resolve(path,String(name)):path);
  if(timer)clearTimeout(timer);
  timer=setTimeout(launch,200);
}
const snapshot=new Map();
async function scanPath(target,out){
  let info;
  try{info=await stat(target);}catch{return;}
  if(info.isDirectory()){
    let entries;
    try{entries=await readdir(target,{withFileTypes:true});}catch{return;}
    for(const entry of entries)await scanPath(resolve(target,entry.name),out);
  }else{
    out.set(target,`${info.mtimeMs}:${info.size}`);
  }
}
for(const path of paths){
  const info=await stat(path);
  await scanPath(path,snapshot);
  try{
    const observer=watch(path,{recursive:info.isDirectory()},(_event,name)=>changed(info.isDirectory()?path:resolve(path,'..'),name));
    observer.on('error',error=>{
      if(error&&['EMFILE','ENOSPC'].includes(error.code))return;
      emit({event:'watch-error',path,message:error.message});stop(1);
    });
    watchers.push(observer);
  }catch(error){
    if(!error||!['EMFILE','ENOSPC'].includes(error.code))throw error;
  }
}
let polling=false;
const pollInterval=setInterval(async()=>{
  if(stopping||polling)return;
  polling=true;
  try{
    const next=new Map();
    for(const path of paths)await scanPath(path,next);
    for(const [file,sig] of next){
      if(snapshot.get(file)!==sig){snapshot.set(file,sig);changed(file,null);}
    }
    for(const file of [...snapshot.keys()]){
      if(!next.has(file)){snapshot.delete(file);changed(file,null);}
    }
  }finally{polling=false;}
},400);
function stop(code=0){
  if(stopping)return;
  exitStatus=code;
  stopping=true;
  clearTimeout(timer);
  clearInterval(pollInterval);
  for(const observer of watchers)observer.close();
  finish();
}
process.on('SIGINT',()=>stop());
process.on('SIGTERM',()=>stop());
emit({event:'watching',paths,command:[process.execPath,script,...auditArgs]});
pending.add('initial');
launch();
