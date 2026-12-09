import fs from 'node:fs';
import path from 'node:path';
import cp from 'node:child_process';
import readline from 'node:readline';
import * as playwright from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
const root='/home/nvidia/ping/productive-ui';
const base=path.join(root,'.artifacts/kanso-cold-353');
const evidence=path.join(root,'evidence/v08/kanso-cold-353');
fs.mkdirSync(base,{recursive:true}); fs.mkdirSync(evidence,{recursive:true});
const G={root,base,evidence,owned:[],browser:null,page:null,server:null,xvfb:null};
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
for await(const line of rl) {
 if(!line.trim())continue;
 let req; const at=new Date().toISOString();
 try {
  req=JSON.parse(line);
  fs.appendFileSync(path.join(evidence,'controller-requests.jsonl'),JSON.stringify({at,...req})+'\n');
  const result=await new AsyncFunction('G','fs','path','cp','playwright',req.code)(G,fs,path,cp,playwright);
  const item={id:req.id,at,finished:new Date().toISOString(),ok:true,result};
  fs.appendFileSync(path.join(evidence,'controller-results.jsonl'),JSON.stringify(item)+'\n');
  process.stdout.write(JSON.stringify(item)+'\n');
 } catch(e) {
  const item={id:req?.id,at,finished:new Date().toISOString(),ok:false,error:String(e),stack:e.stack};
  fs.appendFileSync(path.join(evidence,'controller-results.jsonl'),JSON.stringify(item)+'\n');
  process.stdout.write(JSON.stringify(item)+'\n');
 }
}
