import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const root='/home/nvidia/ping/productive-ui',require=createRequire(root+'/package.json');
const {chromium}=require('playwright'),axe=require('axe-core');
const W=path.join(root,'evidence/v08/catalog-density-245/materials/source'),E=path.join(root,'evidence/v08/catalog-density-245/materials');
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml'};
let browser,server;const results=[];
try{
 server=http.createServer(async(req,res)=>{try{const file=path.resolve(W,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname));if(!file.startsWith(W+'/'))throw Error('path');res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(await fs.readFile(file));}catch{res.statusCode=404;res.end('Not found')}});
 await new Promise(resolve=>server.listen(24922,'127.0.0.1',resolve));
 browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [1440,390])for(const phase of ['before','after'])for(const layout of ['split','stack']){
  const tag=phase+'-'+layout+'-'+width,context=await browser.newContext({viewport:{width,height:960},locale:'zh-TW'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:24922/'+phase+'-'+layout+'/material-preview.html',{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready);
  await page.addScriptTag({content:axe.source});
  const audit=await page.evaluate(()=>axe.run(document,{runOnly:{type:'rule',values:['color-contrast']}}));
  const state=await page.evaluate(()=>{
   const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};
   const workspace=document.querySelector('.pui-workspace'),selected=document.querySelector('.pui-record[aria-pressed="true"]'),meta=selected.querySelector('.pui-meta');
   return{layout:workspace.dataset.layout,columns:getComputedStyle(workspace).gridTemplateColumns,list:box(workspace.children[0]),detail:box(workspace.children[1]),selected:box(selected),selectedBackground:getComputedStyle(selected).backgroundColor,metaColor:getComputedStyle(meta).color,records:[...document.querySelectorAll('.pui-record')].map(e=>e.innerText),fields:[...document.querySelectorAll('input,textarea')].map(e=>({value:e.value,required:e.required})),overflow:document.documentElement.scrollWidth>innerWidth};
  });
  await page.screenshot({path:path.join(E,tag+'.png'),fullPage:true});
  await fs.writeFile(path.join(E,tag+'-axe.json'),JSON.stringify(audit,null,2)+'\n');
  results.push({tag,phase,layout,width,state,pageErrors:errors,violations:audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary,checks:n.any}))}))});
  assert.equal(state.overflow,false,tag+' overflow');assert.deepEqual(errors,[],tag+' script errors');
  if(phase==='after'){assert.equal(state.layout,layout);assert.equal(audit.violations.length,0,tag+' contrast');if(width===1440&&layout==='stack')assert.ok(state.detail.y>=state.list.bottom,tag+' detail below list');if(width===1440&&layout==='split')assert.ok(state.detail.x>state.list.x+state.list.width,tag+' detail beside list');}
  await context.close();
 }
 for(const after of results.filter(r=>r.phase==='after')){const before=results.find(r=>r.phase==='before'&&r.layout===after.layout&&r.width===after.width);assert.deepEqual(after.state.records,before.state.records);assert.deepEqual(after.state.fields,before.state.fields);}
 await fs.writeFile(path.join(E,'rendered-results.json'),JSON.stringify({complete:true,results},null,2)+'\n');
 console.log(JSON.stringify(results.map(r=>({tag:r.tag,layout:r.state.layout,columns:r.state.columns,metaColor:r.state.metaColor,violations:r.violations.length,overflow:r.state.overflow}))));
}finally{if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}
