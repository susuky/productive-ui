import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { createRequire } from 'node:module';
const require = createRequire(process.cwd() + '/package.json');
const { chromium } = require('playwright');
globalThis.fs = fs;
globalThis.evidence = path.resolve('evidence/v08/actual-refinement-415');
globalThis.browser = await chromium.launch({headless:false,args:['--no-sandbox','--window-size=1460,980'],env:{...process.env,DISPLAY:':415'}});
globalThis.context = await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
globalThis.page = await context.newPage();
page.setDefaultTimeout(7000);
globalThis.events = [];
page.on('pageerror', error => { const event={kind:'pageerror',message:error.message,at:new Date().toISOString()}; events.push(event); fs.appendFileSync(evidence+'/browser-events.jsonl',JSON.stringify(event)+'\n'); });
globalThis.snap = async (name) => {const image=evidence+'/'+name+'.jpg'; await page.screenshot({path:image,quality:85});const snapshot=await page.locator('body').ariaSnapshot();fs.writeFileSync(evidence+'/'+name+'.txt',snapshot);return {image,snapshot};};
const rl=readline.createInterface({input:process.stdin,terminal:false});
console.log(JSON.stringify({ready:true}));
for await (const line of rl) {
 let request;
 try {
  request=JSON.parse(line);
  const result=await eval('(async()=>{'+request.code+'})()');
  const response={id:request.id,ok:true,result:result===undefined?null:result};
  fs.appendFileSync(evidence+'/operations.jsonl',JSON.stringify({at:new Date().toISOString(),...request,...response})+'\n');
  console.log(JSON.stringify(response));
 } catch (error) {
  const response={id:request?.id,ok:false,error:String(error)};
  fs.appendFileSync(evidence+'/operations.jsonl',JSON.stringify({at:new Date().toISOString(),...request,...response})+'\n');
  console.log(JSON.stringify(response));
 }
}
await browser.close();