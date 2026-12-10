import fs from 'node:fs/promises';
import path from 'node:path';
import net from 'node:net';
import {spawn,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import readline from 'node:readline';
const root=process.cwd();
const base=path.join(root,'evidence/v08/actual-cold-465');
await fs.mkdir(path.join(base,'private'),{recursive:true,mode:0o700});
await fs.mkdir(path.join(base,'screens'),{recursive:true});
const s={fs,path,net,spawn,execFile:promisify(execFile),root,base,private:path.join(base,'private'),children:[],events:[]};
s.out=x=>process.stdout.write(JSON.stringify(x)+'\n');
s.record=async x=>{s.events.push({at:new Date().toISOString(),...x});await fs.writeFile(path.join(base,'actions.json'),JSON.stringify(s.events,null,2));};
s.child=(name,cmd,args,options={})=>{const p=spawn(cmd,args,{cwd:root,stdio:['ignore','ignore','ignore'],...options});s.children.push({name,p});return p;};
s.cleanup=async()=>{if(s.browser)await s.browser.close().catch(()=>{});for(const {p}of [...s.children].reverse())if(p.exitCode===null)p.kill('SIGTERM');await new Promise(r=>setTimeout(r,1000));for(const {p}of s.children)if(p.exitCode===null)p.kill('SIGKILL');s.out({cleanup:s.children.map(({name,p})=>({name,pid:p.pid,exit:p.exitCode,signal:p.signalCode}))});};
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
s.out({ready:true,pid:process.pid});
for await(const line of rl){if(!line.trim())continue;try{const req=JSON.parse(line);if(req.close){await s.cleanup();break;}if(req.module){const m=await import(path.join(root,req.module));await m.run(s);}else if(req.code){await new (Object.getPrototypeOf(async function(){}).constructor)('s',req.code)(s);}s.out({done:req.id??null});}catch(e){await fs.appendFile(path.join(s.private,'controller-errors.log'),String(e.stack)+'\n');s.out({error:String(e.message),name:e.name});}}
