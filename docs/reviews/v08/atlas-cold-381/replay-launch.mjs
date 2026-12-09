import fs from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import net from 'node:net';
import readline from 'node:readline';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../../..');
const candidate=path.join(root,'.artifacts/atlas-cold-381/candidate');
const state=path.join(root,'.artifacts/atlas-cold-381/replays',new Date().toISOString().replace(/[:.]/g,'-'));
const evidence=path.join(state,'evidence');
await fs.mkdir(evidence,{recursive:true});
const {chromium}=createRequire(path.join(root,'node_modules/playwright/package.json'))('playwright');
const children=[];let browser,context,rl,stopping=false;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const open=port=>new Promise(resolve=>{const s=net.createConnection({host:'127.0.0.1',port});s.once('connect',()=>{s.destroy();resolve(true)});s.once('error',()=>resolve(false));});
function owned(name,argv,env={}){
 const log=createWriteStream(path.join(evidence,name+'.log'));
 const p=spawn(argv[0],argv.slice(1),{cwd:root,env:{...process.env,...env},stdio:['ignore','pipe','pipe']});
 p.stdout.pipe(log,{end:false});p.stderr.pipe(log,{end:false});
 const wait=new Promise(resolve=>p.once('exit',(code,signal)=>{log.end();resolve({name,pid:p.pid,code,signal})}));
 const child={name,p,wait};children.push(child);return child;
}
async function ready(port){for(let i=0;i<150;i++){if(await open(port))return;await pause(100)}throw Error('Port not ready: '+port)}
async function stop(code=0){
 if(stopping)return;stopping=true;rl?.close();process.stdin.pause();
 if(context)await context.tracing.stop({path:path.join(evidence,'replay-trace.zip')}).catch(()=>{});
 if(browser)await browser.close().catch(()=>{});
 for(const c of [...children].reverse()){if(c.p.exitCode===null&&c.p.signalCode===null)c.p.kill('SIGTERM');await c.wait;}
 const exits=await Promise.all(children.map(c=>c.wait));
 const ports={27226:await open(27226),27227:await open(27227)};
 await fs.writeFile(path.join(evidence,'closed.json'),JSON.stringify({exits,ports},null,2));
 process.stdout.write(JSON.stringify({event:'REPLAY_CLOSED',exits,ports})+'\n');process.exit(code);
}
process.on('SIGINT',()=>stop(0));process.on('SIGTERM',()=>stop(0));
try{
 if(await open(27226)||await open(27227))throw Error('Reserved replay port already in use; no existing process was changed.');
 try{await fs.stat('/tmp/.X381-lock');throw Error('Xvfb381 is in use; stop the previous owned replay before starting this one.')}catch(e){if(e.code!=='ENOENT')throw e;}
 owned('xvfb',['Xvfb',':381','-screen','0','1600x1200x24','-nolisten','tcp']);
 owned('server',['python3',path.join(candidate,'review-tools/launch-atlas.py'),'--dist',path.join(candidate,'atlas-dist'),'--state',path.join(state,'runtime'),'--backend-root',path.join(candidate,'atlas-source'),'--port','27226'],{NODE_BINARY:process.execPath,PYTHONDONTWRITEBYTECODE:'1'});
 await ready(27226);
 owned('chrome',[chromium.executablePath(),'--remote-debugging-port=27227','--user-data-dir='+path.join(state,'profile'),'--no-sandbox','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check','--disable-background-networking','--window-size=1440,1000','about:blank'],{DISPLAY:':381'});
 await ready(27227);browser=await chromium.connectOverCDP('http://127.0.0.1:27227');context=browser.contexts()[0];
 await context.tracing.start({screenshots:true,snapshots:true,sources:true});
 const p=context.pages()[0];await p.setViewportSize({width:1440,height:900});p.setDefaultTimeout(15000);
 await p.goto('http://127.0.0.1:27226',{waitUntil:'domcontentloaded'});
 const auth=JSON.parse(await fs.readFile(path.join(state,'runtime/access-private.json'),'utf8'));
 await p.getByRole('textbox',{name:'帳號',exact:true}).fill('atlas381-replay');
 await p.getByRole('textbox',{name:'密碼',exact:true}).fill(auth.accessCode);
 await p.getByRole('button',{name:'登入',exact:true}).click();
 await p.getByRole('textbox',{name:'密碼',exact:true}).waitFor({state:'hidden'});
 const empty=process.argv.includes('--empty');
 const source=process.argv.includes('--original')?path.join(candidate,'inputs/final-workspace.atlas'):path.join(root,'evidence/v08/atlas-cold-381/downloads/07-recipient2-restored-full.atlas');
 if(!empty){
  await p.getByRole('link',{name:'資料與設定',exact:true}).click();
  await p.getByRole('button',{name:'匯入與備份',exact:true}).click();
  await p.getByText('從完整備份還原',{exact:true}).click();
  await p.locator('input[type=file][accept*=".atlas"]').setInputFiles(source);
  await p.getByRole('button',{name:'確認還原或接續',exact:true}).click();
  await p.getByText(/Restored \d+ records and \d+ attachments\./).waitFor({timeout:60000});
  await p.getByRole('link',{name:'Today',exact:true}).click();
 }
 await p.screenshot({path:path.join(evidence,'ready.png'),fullPage:true});
 await fs.writeFile(path.join(evidence,'ready.aria.txt'),await p.locator('body').ariaSnapshot());
 process.stdout.write(JSON.stringify({event:'REPLAY_READY',origin:'http://127.0.0.1:27226',cdp:'http://127.0.0.1:27227',state,source:empty?'empty account':source,ownedPids:children.map(c=>({name:c.name,pid:c.p.pid})),instruction:'Send stop on stdin, or SIGINT, for normal complete cleanup.'})+'\n');
 rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
 for await(const line of rl)if(line.trim()==='stop'){await stop(0);break;}
 await stop(0);
}catch(error){process.stderr.write(String(error.stack||error)+'\n');await stop(1)}
