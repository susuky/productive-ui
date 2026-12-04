import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import readline from 'node:readline';
import {spawn} from 'node:child_process';
import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
const out=process.env.DAILY_COLD7_OUT || path.resolve('docs/reviews/v08/daily-products-cold-7/evidence');
await fs.mkdir(out,{recursive:true});
const data=await fs.mkdtemp(path.join(os.tmpdir(),'daily-cold7-kanso-'));
const freePort=()=>new Promise(r=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p))})});
const port=await freePort(),preview=await freePort();
const server=spawn('node',['docs/cases/products/kanso/v08/iteration-9/fixture.mjs'],{cwd:'/home/nvidia/ping/productive-ui',env:{...process.env,KANSO_V08_DIST:'/tmp/kanso-v08/dist-iteration9',KANSO_V08_DATA:data,KANSO_V08_PORT:String(port),KANSO_V08_PREVIEW:String(preview)},stdio:['ignore','pipe','pipe']});
let serverOutput='';server.stdout.on('data',b=>serverOutput+=b);server.stderr.on('data',b=>serverOutput+=b);
let browser,context,page;
const history=[];
const writeLog=async row=>{history.push(row);await fs.appendFile(path.join(out,'actions.jsonl'),JSON.stringify(row)+'\n')};
const snap=async(name)=>{await page.screenshot({path:path.join(out,name+'.png'),fullPage:false});const text=await page.locator('body').innerText();await fs.writeFile(path.join(out,name+'.txt'),text);return {url:page.url(),text};};
const cleanup=async()=>{await browser?.close().catch(()=>{});server.kill('SIGTERM');await fs.writeFile(path.join(out,'fixture-log.txt'),serverOutput);};
const timer=setTimeout(async()=>{await cleanup();process.exit(2)},25*60*1000);
try{
 for(let i=0;i<100&&!serverOutput.includes('KANSO_V08_FIXTURE');i++)await new Promise(r=>setTimeout(r,100));
 if(!serverOutput.includes('KANSO_V08_FIXTURE'))throw Error(serverOutput);
 browser=await chromium.launch({headless:true,channel:'chrome'});
 context=await browser.newContext({viewport:{width:1440,height:900}});
 page=await context.newPage();page.setDefaultTimeout(5000);
 page.on('pageerror',e=>fs.appendFile(path.join(out,'browser-errors.log'),String(e)+'\n'));
 await page.goto('http://127.0.0.1:'+port);
 await page.waitForTimeout(900);
 console.log(JSON.stringify({ready:true,port,snapshot:await snap('kanso-01-desktop')}));
 const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
 for await(const line of rl){
  if(line==='__quit__')break;
  let code;try{code=JSON.parse(line).code;await writeLog({at:new Date().toISOString(),code});const fn=new Function('page','browser','context','out','snap','fs','server','data','port','return (async()=>{'+code+'})()');const result=await fn(page,browser,context,out,snap,fs,server,data,port);console.log(JSON.stringify({ok:true,result}));}catch(e){const failure={at:new Date().toISOString(),code,error:String(e),stack:e.stack};await fs.appendFile(path.join(out,'failures.jsonl'),JSON.stringify(failure)+'\n');console.log(JSON.stringify({ok:false,error:String(e)}));}
 }
}finally{clearTimeout(timer);await cleanup();console.log('CLOSED');process.stdin.pause();}
