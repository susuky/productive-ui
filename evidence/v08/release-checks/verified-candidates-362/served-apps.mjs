import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright';
const root='/home/nvidia/ping/productive-ui',a=path.join(root,'.artifacts/release-checks/verified-candidates-362'),e=path.join(root,'evidence/v08/release-checks/verified-candidates-362');
const publicRoot=path.join(a,'public-root');fs.mkdirSync(publicRoot,{recursive:true});
fs.symlinkSync(path.join(a,'pages-site'),path.join(publicRoot,'productive-ui'),'dir');
fs.mkdirSync(path.join(e,'served-apps'),{recursive:true});
const out=fs.openSync(path.join(e,'served-http.log'),'w');
const server=spawn('python3',['-m','http.server','27000','--bind','127.0.0.1','--directory',publicRoot],{stdio:['ignore',out,out]});
const report={serverPid:server.pid,sourceCommit:'ec3913c63bd83caae203ee4e93f6a56a5f0263c1',results:[],errors:[]};
let context;
try{
 for(let i=0;i<50;i++){assert.equal(server.exitCode,null);try{const r=await fetch('http://127.0.0.1:27000/productive-ui/');if(r.status===200)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 context=await chromium.launchPersistentContext(path.join(a,'served-browser-profile'),{headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage'],viewport:{width:1440,height:1000}});
 for(const [kind,route] of [['cue','cue-desk'],['shoe','shoe-bench']]){
  const page=await context.newPage(),errors=[];page.on('pageerror',err=>errors.push(String(err)));page.setDefaultTimeout(15000);
  await page.goto('http://127.0.0.1:27000/productive-ui/apps/'+route+'/',{waitUntil:'networkidle'});
  const input=path.join(root,'docs/reviews/v08/cue-shoe-refinement-346',kind,'outputs/native-work.json');
  const expected=JSON.parse(fs.readFileSync(input,'utf8'));
  await page.locator(kind==='cue'?'#data':'#data-button').click();
  await page.locator(kind==='cue'?'#import':'#import-file').setInputFiles(input);await page.locator('#confirm-import').click();
  await page.locator('#data-dialog').waitFor({state:'hidden'});
  await page.locator(kind==='cue'?'#data':'#data-button').click();
  const dp=page.waitForEvent('download');await page.locator(kind==='cue'?'#export':'#export-button').click();
  const download=await dp,filename=path.join(e,'served-apps',kind+'-full-native-export.json');await download.saveAs(filename);await page.locator('#data-close').click();
  const actual=JSON.parse(fs.readFileSync(filename,'utf8'));assert.deepEqual(actual,expected);
  const geometry=[];
  for(const width of [1440,390,320]){
   await page.setViewportSize({width,height:width===1440?1000:844});
   await page.screenshot({path:path.join(e,'served-apps',kind+'-'+width+'.png')});
   geometry.push(await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,canonical:document.querySelector('link[rel=canonical]')?.href,title:document.title,description:document.querySelector('meta[name=description]')?.content,structuredData:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent))})));
  }
  assert.ok(geometry.every(g=>g.scrollWidth===g.width));assert.equal(errors.length,0);
  report.results.push({kind,input,completeNativeDeepEqual:true,recordCount:kind==='cue'?actual.shows.length:actual.records.length,draftCount:Object.keys(actual.drafts).length,geometry,errors});
  await page.close();
 }
 report.pass=true;
}catch(error){report.pass=false;report.errors.push({message:String(error),stack:error.stack});process.exitCode=1;}
finally{
 if(context)await context.close();
 server.kill('SIGTERM');await new Promise(resolve=>server.exitCode!==null||server.signalCode?resolve():server.once('exit',resolve));
 report.serverExit={exitCode:server.exitCode,signal:server.signalCode};report.browserClosed=true;
 fs.writeFileSync(path.join(e,'served-apps-results.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
}
