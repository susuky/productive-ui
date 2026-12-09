import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire('/home/nvidia/ping/kanso/package.json');
const {chromium}=require('playwright');
const root='/home/nvidia/ping/productive-ui';
const docs=path.join(root,'docs/reviews/v08/novice-builder-419');
const evidence=path.join(root,'evidence/v08/novice-builder-419');
const artifacts=path.join(root,'.artifacts/novice-builder-419');
for(const p of [docs,evidence,artifacts,path.join(docs,'steps')]) fs.mkdirSync(p,{recursive:true});
const lifecycle=(event)=>fs.appendFileSync(path.join(evidence,'lifecycle.ndjson'),JSON.stringify({at:new Date().toISOString(),...event})+'\n');
const children=new Map();
const S={fs,path,spawn,chromium,root,docs,evidence,artifacts,children,lifecycle};
S.start=(name,argv,options={})=>{
  if(children.has(name)&&children.get(name).exitCode===null)throw new Error('Already running: '+name);
  const log=fs.openSync(path.join(evidence,name+'.log'),'a');
  const p=spawn(argv[0],argv.slice(1),{cwd:root,env:{...process.env,...options.env},stdio:['ignore',log,log],...options});
  fs.closeSync(log);children.set(name,p);lifecycle({event:'start',name,pid:p.pid,argv,env:options.env||{}});
  p.on('exit',(code,signal)=>lifecycle({event:'exit',name,pid:p.pid,code,signal}));
  return {name,pid:p.pid};
};
S.run=async(argv,options={})=>await new Promise((resolve,reject)=>{
  const p=spawn(argv[0],argv.slice(1),{cwd:root,env:process.env,stdio:['ignore','pipe','pipe'],...options});
  let stdout='',stderr='';p.stdout.on('data',x=>stdout+=x);p.stderr.on('data',x=>stderr+=x);p.on('error',reject);
  p.on('exit',(code,signal)=>resolve({argv,code,signal,stdout,stderr}));
});
S.stop=async(name)=>{
  const p=children.get(name);if(!p)return {name,absent:true};
  if(p.exitCode!==null||p.signalCode!==null)return {name,code:p.exitCode,signal:p.signalCode};
  const exited=new Promise(resolve=>p.once('exit',(code,signal)=>resolve({name,code,signal})));
  p.kill('SIGTERM');return await exited;
};
S.capture=async(page,name)=>{
  await page.screenshot({path:path.join(evidence,name+'.png'),fullPage:false});
  fs.writeFileSync(path.join(evidence,name+'.txt'),await page.locator('body').innerText());
  return {image:'evidence/v08/novice-builder-419/'+name+'.png',url:page.url()};
};
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
console.log(JSON.stringify({ready:true,pid:process.pid}));
for await(const line of rl){
  if(!line.trim())continue;
  const started=Date.now();let req;
  try{
    req=JSON.parse(line);
    if(req.op==='close'){
      if(S.context)await S.context.close();
      for(const name of [...children.keys()].reverse())await S.stop(name);
      lifecycle({event:'controller-close'});console.log(JSON.stringify({id:req.id,closed:true}));break;
    }
    if(!/^[a-z0-9_-]+$/.test(req.id))throw new Error('Use a plain step id');
    fs.writeFileSync(path.join(docs,'steps',req.id+'.mjs'),req.code+'\n');
    const result=await new AsyncFunction('S',req.code)(S);
    const record={id:req.id,started:new Date(started).toISOString(),durationMs:Date.now()-started,ok:true,result};
    fs.appendFileSync(path.join(evidence,'actions.ndjson'),JSON.stringify(record)+'\n');console.log(JSON.stringify(record));
  }catch(error){
    const record={id:req?.id,started:new Date(started).toISOString(),durationMs:Date.now()-started,ok:false,error:String(error),stack:error.stack};
    fs.appendFileSync(path.join(evidence,'actions.ndjson'),JSON.stringify(record)+'\n');console.log(JSON.stringify(record));
  }
}
