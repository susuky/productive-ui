import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import {createRequire} from 'node:module';
const ev=path.resolve('evidence/v08/diagram-adapters-29'),priv=path.resolve('.artifacts/diagram-adapters-29/tools/drawio-32.8.0'),require=createRequire(path.join(process.cwd(),'package.json')),{chromium}=require('playwright');
const html='<!doctype html><meta charset="utf-8"><style>body{margin:0;background:white}#diagram{position:relative;width:1600px;height:1200px;overflow:visible}</style><script>window.mxBasePath="/";window.onDrawioViewerLoad=()=>window.nativeReady=true;</script><script src="/viewer-static.min.js"></script><div id="diagram"></div>';
const server=http.createServer((req,res)=>{if(req.url==='/'){res.setHeader('content-type','text/html');res.end(html);}else if(req.url==='/viewer-static.min.js'){res.setHeader('content-type','text/javascript');res.end(fs.readFileSync(path.join(priv,'viewer-static.min.js')));}else res.writeHead(404).end();});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const log={version:fs.readFileSync(path.join(priv,'VERSION'),'utf8'),source:'Official jgraph/drawio v32.8.0 viewer-static.min.js',runs:[]};
try{
browser=await chromium.launch({headless:true});const context=await browser.newContext({viewport:{width:1600,height:1200}});const page=await context.newPage();page.on('pageerror',e=>(log.errors??=[]).push(e.message));
await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.nativeReady&&window.Graph);
for(const name of ['reading-day-bad','reading-day']){
 const source=fs.readFileSync(path.join(ev,name+'.drawio'),'utf8');
 const rendered=await page.evaluate(async xml=>{
  const container=document.getElementById('diagram');container.innerHTML='';
  const graph=new Graph(container);graph.setEnabled(false);
  const doc=mxUtils.parseXml(xml),model=doc.getElementsByTagName('mxGraphModel')[0];
  new mxCodec(doc).decode(model,graph.getModel());graph.refresh();await document.fonts.ready;
  const svg=graph.getSvg('#ffffff',1,10);
  const nativeModel=new mxCodec().encode(graph.getModel());
  return {svg:mxUtils.getXml(svg),nativeModel:mxUtils.getXml(nativeModel),ids:[...svg.querySelectorAll('[data-cell-id]')].map(e=>e.getAttribute('data-cell-id')),bounds:graph.getGraphBounds(),cells:Object.values(graph.getModel().cells).map(c=>({id:c.id,value:typeof c.value==='string'?c.value:mxUtils.getXml(c.value),parent:c.parent?.id,source:c.source?.id,target:c.target?.id,geometry:c.geometry})),version:window.EditorUi?.VERSION||window.Editor?.version||null};
 },source);
 fs.writeFileSync(path.join(ev,name+'-native.svg'),rendered.svg);fs.writeFileSync(path.join(ev,name+'-native-model.xml'),rendered.nativeModel);
 await page.screenshot({path:path.join(ev,name+'-official-viewer.png'),fullPage:true});
 delete rendered.svg;delete rendered.nativeModel;log.runs.push({name,...rendered});
}
log.browser=browser.version();await context.close();
}catch(error){log.failure={message:error.message,stack:error.stack};process.exitCode=1;}
finally{if(browser)await browser.close();await new Promise(r=>server.close(r));fs.writeFileSync(path.join(ev,'drawio-local-native-consumer.json'),JSON.stringify(log,null,2));}
console.log(JSON.stringify({...log,runs:log.runs.map(r=>({name:r.name,ids:r.ids,bounds:r.bounds}))},null,2));
