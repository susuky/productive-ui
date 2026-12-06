import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {attachSourceDesign, applySourceVariant} from './productive-ui/scripts/live-source.mjs';
const root='/home/nvidia/ping/productive-ui';
const require=createRequire(root+'/package.json');
const {chromium}=require('playwright');
const fixture=path.join(root,'.artifacts/skill-breadth-35/live-fixture');
const evidence=path.join(root,'evidence/v08/skill-breadth-35/live');
await fs.mkdir(fixture,{recursive:true});await fs.mkdir(evidence,{recursive:true});
const originalCSS='body{margin:0;background:#f2efe7;color:#263e37;font:18px system-ui;padding:40px}#workspace{display:grid;grid-template-columns:1fr;gap:24px}article{padding:24px;background:white}button,input{font:inherit;padding:12px}';
await fs.writeFile(fixture+'/style.css',originalCSS);
await fs.writeFile(fixture+'/index.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>Edition desk</title><link rel="stylesheet" href="style.css"><h1>Edition desk</h1><main id="workspace"><article><h2>Ready to print</h2><p>24 copies · Linen edition</p><label>Edition note <input id="note"></label><button id="save">Save</button><p id="saved" role="status"></p></article><article><h2>Press schedule</h2><p>Thursday · 14:30</p><p>Paper: warm white, 140 gsm</p></article></main><script>note.value=localStorage.getItem("editionNote")||"";save.onclick=()=>{localStorage.setItem("editionNote",note.value);saved.textContent="Saved"}</script></html>');
const server=http.createServer(async(req,res)=>{try{res.setHeader('Content-Type',req.url.endsWith('.css')?'text/css':'text/html');res.setHeader('Cache-Control','no-store');res.end(await fs.readFile(fixture+(req.url==='/'?'/index.html':req.url)));}catch{res.writeHead(404).end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1200,height:760}});
const record={url,actualBrowser:browser.version(),observations:[],failures:[]};
try{
 await page.goto(url);await page.locator('#note').fill('繁體中文版 · carry the margin note into the next run');await page.locator('#save').click();
 record.before=await page.locator('#workspace').evaluate(e=>({columns:getComputedStyle(e).gridTemplateColumns,note:document.querySelector('#note').value}));
 await page.screenshot({path:evidence+'/before.png'});
 const before='#workspace{display:grid;grid-template-columns:1fr;gap:24px}';
 const variant={id:'split',label:'Editorial split',selector:'#workspace',css:'$target{grid-template-columns:1.4fr 1fr;gap:40px}',edits:[{path:'style.css',before,after:'#workspace{display:grid;grid-template-columns:1.4fr 1fr;gap:40px}'}]};
 await attachSourceDesign(page,{root:fixture,variants:[variant]});
 await page.locator('#workspace').click({position:{x:3,y:3}});
 await page.getByRole('button',{name:'Parent',exact:true}).click();
 await page.getByRole('button',{name:'Editorial split',exact:true}).click();
 record.preview=await page.locator('#workspace').evaluate(e=>getComputedStyle(e).gridTemplateColumns);
 await fs.appendFile(fixture+'/style.css','\n/* Concurrent unrelated work: preserve this note. */');
 await page.getByRole('button',{name:'Accept',exact:true}).click();
 await page.waitForFunction(()=>window.__puiDesign?.getState().phase==='applied');
 record.applied=await page.evaluate(()=>window.__puiDesign.getState());
 await page.evaluate(()=>window.__puiDesign.dispose());
 await page.reload();
 record.after=await page.locator('#workspace').evaluate(e=>({columns:getComputedStyle(e).gridTemplateColumns,note:document.querySelector('#note').value,overlay:!!document.querySelector('[data-pui-design-overlay]')}));
 assert.equal(record.after.columns,record.preview);assert.equal(record.after.note,record.before.note);assert.equal(record.after.overlay,false);
 assert.match(await fs.readFile(fixture+'/style.css','utf8'),/Concurrent unrelated work/);
 await page.screenshot({path:evidence+'/after.png'});
 await fs.copyFile(fixture+'/style.css',evidence+'/accepted-source.css');
 try{await applySourceVariant(fixture,variant);throw new Error('Expected stale proposal failure');}catch(error){assert.match(error.message,/expected one matching/);record.failures.push({case:'stale proposal',message:error.message});}
 await fs.appendFile(fixture+'/style.css','\n#repeat{color:red} #repeat{color:red}');
 try{await applySourceVariant(fixture,{id:'ambiguous',edits:[{path:'style.css',before:'#repeat{color:red}',after:'#repeat{color:green}'}]});throw new Error('Expected ambiguous failure');}catch(error){assert.match(error.message,/found 2/);record.failures.push({case:'ambiguous region',message:error.message});}
 record.result='passed';
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));await fs.writeFile(evidence+'/actual-operation.json',JSON.stringify(record,null,2));}
console.log(JSON.stringify(record,null,2));
