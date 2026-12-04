import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import readline from 'node:readline';
const repo='/home/nvidia/ping/training-atlas';
const out='/home/nvidia/ping/productive-ui/docs/reviews/v08/daily-products-cold-8';
await fs.mkdir(out,{recursive:true});
const priv="/tmp/daily-products-cold-8-DOSegQ";
const env=Object.fromEntries((await fs.readFile('/proc/2760250/environ','utf8')).split('\0').filter(Boolean).map(x=>{const i=x.indexOf('=');return [x.slice(0,i),x.slice(i+1)]}));
globalThis.secret=env.DEV_AUTH_SECRET;
const fixtureEnv={...process.env,ATLAS_TEST_URL:'http://127.0.0.1:3015',ATLAS_TEST_DEV_SECRET:secret,ATLAS_TEST_DB:path.resolve(repo,env.LOCAL_DB),ATLAS_TEST_OUTPUT:priv};

globalThis.fixture=JSON.parse(await fs.readFile(path.join(priv,'fixture.json'),'utf8'));
const require=createRequire('/home/nvidia/ping/productive-ui/package.json');
const {chromium}=require('playwright');
globalThis.fs=fs;globalThis.path=path;globalThis.out=out;globalThis.priv=priv;globalThis.chromium=chromium;
globalThis.browser=await chromium.launch({headless:true,args:['--no-sandbox']});
globalThis.context=await browser.newContext({viewport:{width:1440,height:900},timezoneId:'Asia/Taipei'});
globalThis.page=await context.newPage();
await page.clock.setFixedTime(new Date(fixture.at));
globalThis.events=[];
page.on('pageerror',e=>events.push({type:'pageerror',message:e.message}));
globalThis.shot=async name=>{const dest=path.join(out,name+'.png');await page.screenshot({path:dest});return dest;};
globalThis.snap=async()=>({url:page.url(),title:await page.title(),body:await page.locator('body').innerText(),forms:await page.locator('input,textarea,select').evaluateAll(es=>es.map(e=>({tag:e.tagName,type:e.type,name:e.name,placeholder:e.getAttribute('placeholder'),aria:e.getAttribute('aria-label'),value:e.type==='password'?'[secret]':e.value}))),buttons:await page.getByRole('button').allTextContents()});
await page.goto('http://127.0.0.1:3015',{waitUntil:'networkidle'});
await shot('atlas-00-login');
console.log(JSON.stringify({ready:true,privateDir:priv,fixture:{name:fixture.name,at:fixture.at,count:fixture.count},screen:await snap()}));
const rl=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
try{for await(const line of rl){if(!line.trim())continue;let req;try{req=JSON.parse(line);if(req.close)break;const result=await(new Function('return (async()=>{'+req.code+'})()'))();console.log(JSON.stringify({id:req.id,ok:true,result}));}catch(e){console.log(JSON.stringify({id:req?.id,ok:false,error:String(e),stack:e.stack}));}}}
finally{await browser.close();if(globalThis.kansoChild){globalThis.kansoChild.kill('SIGTERM');}console.log('REVIEW_WORKER_CLOSED');}
