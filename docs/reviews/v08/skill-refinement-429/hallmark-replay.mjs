import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
export default async function(runtime,children){
 const root='/home/nvidia/ping/productive-ui';
 const A=path.join(root,'.artifacts/skill-refinement-429');
 const E=path.join(root,'evidence/v08/skill-refinement-429');
 const out=fs.openSync(path.join(E,'23-hallmark-after.stdout.json'),'w');
 const err=fs.openSync(path.join(E,'23-hallmark-after.stderr.txt'),'w');
 const args=[path.join(A,'upstream/hallmark/scripts/sloplint.mjs'),path.join(root,'docs/home.css'),'--scope','page','--url','http://127.0.0.1:29200/','--json'];
 const start=Date.now();
 const child=spawn(process.execPath,args,{cwd:path.join(A,'route-workspace'),env:{...process.env,CHROME_PATH:runtime.chrome,HALLMARK_PUPPETEER:runtime.dependencyRoot},stdio:['ignore',out,err]});
 fs.closeSync(out);fs.closeSync(err);children.push(child);
 const outcome=await new Promise(resolve=>child.once('exit',(code,signal)=>resolve({code,signal,ms:Date.now()-start})));
 const output=JSON.parse(fs.readFileSync(path.join(E,'23-hallmark-after.stdout.json'),'utf8'));
 const result={command:[process.execPath,...args],outcome,summary:output.summary,focusFindings:output.findings.filter(x=>x.gate==='26a'),liveFindings:output.findings.filter(x=>x.file.startsWith('http:'))};
 fs.writeFileSync(path.join(E,'24-hallmark-after-result.json'),JSON.stringify(result,null,2)+'\n');
 return result;
}
