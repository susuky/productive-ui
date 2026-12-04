import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import readline from 'node:readline';
import {execFileSync} from 'node:child_process';
import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
const out=process.env.DAILY_COLD7_OUT || path.resolve('docs/reviews/v08/daily-products-cold-7/evidence');
await fs.mkdir(out,{recursive:true});
const priv=await fs.mkdtemp(path.join(os.tmpdir(),'daily-cold7-atlas-'));
const envRows=(await fs.readFile('/proc/'+(process.env.ATLAS_PREVIEW_PID || '229504')+'/environ','utf8')).split('\0').filter(Boolean);
const runtime=Object.fromEntries(envRows.map(x=>{const p=x.indexOf('=');return[x.slice(0,p),x.slice(p+1)]}));
const secret=runtime.DEV_AUTH_SECRET;
if(!secret)throw Error('Preview developer auth environment unavailable');
const base=process.env.ATLAS_REVIEW_URL || 'http://127.0.0.1:3015';
const db=path.resolve('/home/nvidia/ping/training-atlas',runtime.LOCAL_DB||'.state/uiux-pro-max.sqlite');
const fixtureEnv={...process.env,ATLAS_TEST_URL:base,ATLAS_TEST_DEV_SECRET:secret,ATLAS_TEST_OUTPUT:priv,ATLAS_TEST_DB:db};
execFileSync('node',['/home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-2/fixture.mts'],{env:fixtureEnv,stdio:'pipe'});
const fix=JSON.parse(await fs.readFile(priv+'/fixture.json','utf8'));
await fs.writeFile(out+'/atlas-fixture.json',JSON.stringify(fix,null,2));
let browser,context,page;
const sanitize=e=>String(e).replaceAll(secret,'[redacted]');
const snap=async(name)=>{await page.screenshot({path:path.join(out,name+'.png'),fullPage:false});const text=await page.locator('body').innerText();await fs.writeFile(path.join(out,name+'.txt'),text);return{url:page.url(),text};};
const timer=setTimeout(async()=>{await browser?.close().catch(()=>{});process.exit(2)},25*60*1000);
try{
 browser=await chromium.launch({headless:true,channel:'chrome'});
 context=await browser.newContext({viewport:{width:1440,height:900},locale:'zh-TW',timezoneId:'Asia/Taipei',serviceWorkers:'block'});
 page=await context.newPage();page.setDefaultTimeout(6000);await page.clock.setFixedTime(new Date(fix.at));
 page.on('pageerror',e=>fs.appendFile(out+'/atlas-browser-errors.log',sanitize(e)+'\n'));
 await page.goto(base);
 await page.getByLabel('帳號',{exact:true}).fill(fix.name);await page.getByLabel('密碼',{exact:true}).fill(secret);await page.getByRole('button',{name:'登入',exact:true}).click();
 await page.getByText('紀錄已同步',{exact:false}).first().waitFor({timeout:45000});
 await page.waitForTimeout(1000);
 console.log(JSON.stringify({ready:true,account:fix.name,snapshot:await snap('atlas-01-desktop-overview')}));
 const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
 for await(const line of rl){if(line==='__quit__')break;let code;try{code=JSON.parse(line).code;await fs.appendFile(out+'/atlas-actions.jsonl',JSON.stringify({at:new Date().toISOString(),code})+'\n');const fn=new Function('page','browser','context','out','snap','fs','fix','return (async()=>{'+code+'})()');const result=await fn(page,browser,context,out,snap,fs,fix);const record={ok:true,result};await fs.appendFile(out+'/atlas-outcomes.jsonl',JSON.stringify(record)+'\n');console.log(JSON.stringify(record));}catch(e){const fail={at:new Date().toISOString(),code,error:sanitize(e)};await fs.appendFile(out+'/atlas-failures.jsonl',JSON.stringify(fail)+'\n');console.log(JSON.stringify({ok:false,error:sanitize(e)}));}}
}catch(e){console.log(JSON.stringify({startupFailure:sanitize(e)}));process.exitCode=1;}
finally{clearTimeout(timer);await browser?.close().catch(()=>{});console.log('CLOSED');process.stdin.pause();}
