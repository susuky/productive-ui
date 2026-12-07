import fs from 'node:fs';import path from 'node:path';import readline from 'node:readline';import {chromium} from 'playwright';
Object.assign(globalThis,{fs,path,chromium,R:process.cwd(),E:process.cwd()+'/evidence/v08/ordinary-evolution-156',A:process.cwd()+'/.artifacts/ordinary-evolution-156',F:process.cwd()+'/evidence/v08/ordinary-cold-151'});
globalThis.ctx=await chromium.launchPersistentContext(A+'/design-profile',{headless:true,viewport:{width:1440,height:960},acceptDownloads:true,args:['--disable-dev-shm-usage','--no-sandbox']});globalThis.p=ctx.pages()[0];console.log('READY');
const rl=readline.createInterface({input:process.stdin});
for await (const line of rl){try{const q=JSON.parse(line);fs.appendFileSync(E+'/driver-input.jsonl',JSON.stringify(q)+'\n');await (0,eval)('(async()=>{'+q.code+'})()');console.log('CELL_OK');}catch(e){fs.appendFileSync(E+'/driver-errors.txt',e.stack+'\n');console.log(e.stack);}}
await ctx.close();
