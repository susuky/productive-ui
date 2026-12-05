import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import {createRequire} from 'node:module';
const ev=path.resolve('evidence/v08/diagram-adapters-29'),require=createRequire(path.join(process.cwd(),'package.json')),{chromium}=require('playwright');
const url='https://embed.diagrams.net/?embed=1&proto=json&spin=1&libraries=0&noExitBtn=1&ui=min&configure=1';
const html='<!doctype html><meta charset="utf-8"><style>body{margin:0}iframe{border:0;width:1440px;height:1000px}</style><script>window.events=[];window.addEventListener("message",e=>{if(e.origin!=="https://embed.diagrams.net")return;try{const m=JSON.parse(e.data);window.events.push(m);if(m.event==="configure")e.source.postMessage(JSON.stringify({action:"configure",config:{preserveViewState:true}}),e.origin);}catch{}});window.send=m=>document.querySelector("iframe").contentWindow.postMessage(JSON.stringify(m),"https://embed.diagrams.net");</script><iframe src="'+url+'"></iframe>';
const server=http.createServer((req,res)=>{res.setHeader('content-type','text/html');res.end(html);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser,page;const log={url,started:new Date().toISOString(),attempts:[]};
try{
 browser=await chromium.launch({headless:true});const context=await browser.newContext({viewport:{width:1440,height:1000}});page=await context.newPage();
 page.on('pageerror',e=>(log.errors??=[]).push(String(e)));await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.events.some(e=>e.event==='init'),{},{timeout:60000});
 const frame=page.frames().find(f=>f.url().startsWith('https://embed.diagrams.net/'));
 log.nativeVersion=await frame.evaluate(()=>({editor:typeof Editor==='undefined'?null:Editor.version,mxClient:typeof mxClient==='undefined'?null:mxClient.VERSION}));
 for(const name of ['reading-day-bad','reading-day']){
  const xml=fs.readFileSync(path.join(ev,name+'.drawio'),'utf8');const before=await page.evaluate(()=>window.events.length);
  await page.evaluate(xml=>window.send({action:'load',xml,autosave:1,title:'Reading day',fit:1}),xml);
  await page.waitForFunction(i=>window.events.slice(i).some(e=>e.event==='load'),before,{timeout:30000});
  await page.screenshot({path:path.join(ev,name+'-native-editor.png')});
  const exportStart=await page.evaluate(()=>window.events.length);
  await page.evaluate(()=>window.send({action:'export',format:'xmlsvg',embedCellMetadata:true,border:10,scale:1}));
  await page.waitForFunction(i=>window.events.slice(i).some(e=>e.event==='export'),exportStart,{timeout:30000});
  const message=await page.evaluate(i=>window.events.slice(i).find(e=>e.event==='export'),exportStart);
  if(message.error)throw new Error(message.error);
  const uri=message.data,comma=uri.indexOf(',');const output=uri.slice(0,comma).includes(';base64')?Buffer.from(uri.slice(comma+1),'base64'):Buffer.from(decodeURIComponent(uri.slice(comma+1)));
  fs.writeFileSync(path.join(ev,name+'-native.drawio.svg'),output);
  log.attempts.push({name,exportBytes:output.length,load:(await page.evaluate(i=>window.events.slice(i).find(e=>e.event==='load'),before))});
 }
 // The native Save control returns a separate editable file via the documented event.
 const start=await page.evaluate(()=>window.events.length);
 const save=frame.getByText('Save',{exact:true});log.saveControls=await save.count();
 if(await save.count()){await save.first().click();await page.waitForFunction(i=>window.events.slice(i).some(e=>e.event==='save'),start,{timeout:15000});const saved=await page.evaluate(i=>window.events.slice(i).find(e=>e.event==='save'),start);fs.writeFileSync(path.join(ev,'reading-day-native-saved.drawio'),saved.xml);log.saved=true;}
 log.browser=browser.version();log.events=await page.evaluate(()=>window.events);
 // Retain full protocol response without duplicating data URI payload in the readable event log.
 log.events=log.events.map(m=>{const c={...m};if(c.data)c.data='[retained as the named native SVG file]';return c;});
 await context.close();
}catch(e){log.failure={message:e.message,stack:e.stack};if(page){await page.screenshot({path:path.join(ev,'drawio-native-failure.png')}).catch(()=>{});log.events=await page.evaluate(()=>window.events).catch(()=>[]);}process.exitCode=1;}
finally{if(browser)await browser.close();await new Promise(r=>server.close(r));log.finished=new Date().toISOString();fs.writeFileSync(path.join(ev,'drawio-native-consumer.json'),JSON.stringify(log,null,2));}
console.log(JSON.stringify({...log,events:log.events?.map(e=>({event:e.event,error:e.error}))},null,2));
