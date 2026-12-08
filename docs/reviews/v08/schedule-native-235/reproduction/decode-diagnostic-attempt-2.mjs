#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
const root=process.cwd();
const out=path.resolve('evidence/v08/schedule-native-235/attempt-2');
await fs.mkdir(out,{recursive:true});
const xml=await fs.readFile('evidence/v08/schedule-native-235/two-critical.drawio','utf8');
const require=createRequire(path.join(root,'package.json'));
const {chromium}=require('playwright');
const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'});
try{
  const page=await browser.newPage();
  await page.setContent('<!doctype html><main id="graphs"></main>');
  await page.evaluate(()=>{window.mxLoadResources=false;window.mxLoadStylesheets=false;window.urlParams={};});
  await page.addScriptTag({path:path.join(root,'.artifacts/diagram-adapters-29/tools/drawio-32.8.0/viewer-static.min.js')});
  const report=await page.evaluate(xml=>{
    const results=[];
    for(const mode of ['whole-document','selected-model-document']){
      const full=mxUtils.parseXml(xml);
      const selected=[...full.getElementsByTagName('diagram')].find(n=>n.getAttribute('id')==='schedule');
      const original=selected.getElementsByTagName('mxGraphModel')[0];
      const document=mode==='whole-document'?full:mxUtils.parseXml(mxUtils.getXml(original));
      const modelNode=mode==='whole-document'?original:document.documentElement;
      const container=window.document.createElement('div');window.document.getElementById('graphs').appendChild(container);
      const graph=new Graph(container);
      const codec=new mxCodec(document);
      let decoded,error=null;
      try{decoded=codec.decode(modelNode,graph.getModel());graph.refresh();}
      catch(e){error={name:e.name,message:e.message,stack:e.stack};}
      const model=graph.getModel();
      const cells=Object.values(model.cells||{}).map(cell=>({
        id:cell.id,vertex:cell.vertex,edge:cell.edge,parent:cell.parent?.id,children:cell.children?.map(c=>c.id),
        valueType:typeof cell.value,valueNode:cell.value?.nodeName,valueString:String(cell.value),
        attrs:cell.value?.attributes?Object.fromEntries([...cell.value.attributes].map(a=>[a.name,a.value])):null
      }));
      results.push({mode,error,decodedSame:decoded===model,decodedName:decoded?.constructor?.name,
        modelName:model.constructor?.name,sourceNode:modelNode.nodeName,sourceRootChildren:modelNode.getElementsByTagName('root')[0]?.children.length,
        codecPresent:Boolean(mxCodecRegistry.getCodec('mxGraphModel')),rootId:model.getRoot()?.id,cells,
        native:mxUtils.getXml(new mxCodec().encode(model))});
    }
    return results;
  },xml);
  await fs.writeFile(path.join(out,'decode-diagnostic.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report.map(({mode,error,decodedSame,codecPresent,sourceRootChildren,rootId,cells})=>({
    mode,error,decodedSame,codecPresent,sourceRootChildren,rootId,
    cellCount:cells.length,vertexCount:cells.filter(c=>c.vertex).length,
    durationCount:cells.filter(c=>c.attrs?.duration).length,ids:cells.map(c=>c.id)
  })),null,2));
}finally{await browser.close();}
