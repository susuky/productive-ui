import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import {createRequire} from 'node:module';
const ev=path.resolve('evidence/v08/diagram-adapters-29'),priv=path.resolve('.artifacts/diagram-adapters-29/tools');
const require=createRequire(path.join(process.cwd(),'package.json')),{chromium}=require('playwright');
const input=JSON.parse(fs.readFileSync(path.join(ev,'original-inputs.json'),'utf8'));
const server=http.createServer((req,res)=>{if(req.url==='/'){res.setHeader('content-type','text/html');res.end('<script src="/native-probe.js"></script>');return;}try{res.setHeader('content-type','text/javascript');res.end(fs.readFileSync(path.join(priv,req.url)));}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const record={};
try{
browser=await chromium.launch({headless:true});const page=await browser.newPage();
await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.D29);
const elements=await page.evaluate(v=>window.D29.convertToExcalidrawElements([
{type:'rectangle',id:'request',x:60,y:80,width:320,height:120,groupIds:['team'],label:{id:'request-label',text:v.intake,fontFamily:2,fontSize:20}},
{type:'rectangle',id:'desk',x:620,y:80,width:240,height:120,groupIds:['team'],label:{id:'desk-label',text:v.desk,fontFamily:2,fontSize:20}},
{type:'rectangle',id:'volunteer',x:60,y:350,width:280,height:100,groupIds:['team'],label:{id:'volunteer-label',text:v.volunteer,fontFamily:2,fontSize:20}},
{type:'arrow',id:'handoff',x:380,y:140,width:240,height:0,start:{id:'request'},end:{id:'desk'},label:{id:'handoff-label',text:v.edge,fontFamily:2,fontSize:18},roughness:0},
{type:'arrow',id:'checkin',x:200,y:350,width:0,height:-150,start:{id:'volunteer'},end:{id:'request'},roughness:0},
{type:'text',id:'notes',x:60,y:520,text:v.long,fontFamily:2,fontSize:18},
{type:'text',id:'spaces',x:60,y:720,text:v.spaces,fontFamily:2,fontSize:18},
{type:'frame',id:'station',x:20,y:20,width:900,height:250,name:v.group,children:[]}
],{regenerateIds:false}),input);
for(const element of elements){
 if(['request','request-label','desk','desk-label'].includes(element.id))element.frameId='station';
 if(element.type==='text'&&element.id==='notes')element.originalText=input.long;
}
const scene={type:'excalidraw',version:2,source:'Original reading-day fixture authored for Productive UI adapter review',elements,appState:{viewBackgroundColor:'#ffffff',exportWithDarkMode:false},files:{}};
fs.writeFileSync(path.join(ev,'reading-day.excalidraw'),JSON.stringify(scene,null,2)+'\n');
const bad=structuredClone(scene);
bad.elements.find(e=>e.id==='desk').x=180;
bad.elements.find(e=>e.id==='desk-label').x=210;
bad.elements.find(e=>e.id==='request').width=70;
bad.elements.find(e=>e.id==='request-label').x=90;
bad.elements.find(e=>e.id==='volunteer').x=790;
bad.elements.find(e=>e.id==='volunteer').y=210;
bad.elements.find(e=>e.id==='volunteer').frameId='station';
fs.writeFileSync(path.join(ev,'reading-day-bad.excalidraw'),JSON.stringify(bad,null,2)+'\n');
const broken=structuredClone(scene);broken.elements.find(e=>e.id==='handoff').endBinding.elementId='absent-desk';
fs.writeFileSync(path.join(ev,'reading-day-missing-binding.excalidraw'),JSON.stringify(broken,null,2)+'\n');
const duplicate=structuredClone(scene);duplicate.elements.push({...duplicate.elements[0]});
fs.writeFileSync(path.join(ev,'reading-day-duplicate-id.excalidraw'),JSON.stringify(duplicate,null,2)+'\n');
record.ids=elements.map(e=>({id:e.id,type:e.type,containerId:e.containerId,boundElements:e.boundElements}));record.browser=browser.version();
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));fs.writeFileSync(path.join(ev,'excalidraw-fixture-generation.json'),JSON.stringify(record,null,2));}
console.log(JSON.stringify(record,null,2));
