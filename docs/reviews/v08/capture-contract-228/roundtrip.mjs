import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const root='/home/nvidia/ping/productive-ui';
const evidence=path.join(root,'evidence/v08/capture-contract-228');
const before=await import(pathToFileURL(path.join(evidence,'before/capture-design.mjs')));
const candidate=await import(pathToFileURL(path.join(evidence,'candidate/capture-design.mjs')));
const cases=[
  {id:'empty',kind:'textarea',value:''},
  {id:'plain',kind:'textarea',value:'第一段'},
  {id:'leading-one',kind:'textarea',value:'\n第一段\n第二段'},
  {id:'leading-two',kind:'textarea',value:'\n\n第一段\n\n第二段'},
  {id:'only-newline',kind:'textarea',value:'\n'},
  {id:'symbols',kind:'textarea',value:'\n中文 <article> & "quoted"\n東京 café'},
  {id:'trailing',kind:'textarea',value:'第一段\n\n'},
  {id:'pre-leading',kind:'pre',value:'\nconst value = "原值";\n第二行'},
  {id:'pre-two',kind:'pre',value:'\n\n原始縮排\n  第二行'},
  {id:'pre-nested',kind:'pre-nested',value:'\n嵌套 code\n  第二行'},
  {id:'listing-leading',kind:'listing',value:'\n舊格式原文\n第二行'}
];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const markup=cases.map(c=>{
  const text=esc(c.value);
  if(c.kind==='textarea')return '<label>'+c.id+'<textarea id="'+c.id+'" aria-label="'+c.id+'"></textarea></label>';
  if(c.kind==='pre-nested')return '<pre id="'+c.id+'"><code>'+text+'</code></pre>';
  const initial=c.value.startsWith('\n')?'\n':'';
  return '<'+c.kind+' id="'+c.id+'">'+initial+text+'</'+c.kind+'>';
}).join('\n');
const html='<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>Full text capture contract</title><style>body{margin:24px;font:16px/1.5 sans-serif;color:#18251f;background:#fafcfb}label{display:block;margin:12px 0}textarea{display:block;width:560px;min-height:90px;font:inherit}pre,listing{font:14px/1.5 monospace;white-space:pre-wrap;border:1px solid #bac7bf;padding:12px}</style></head><body><h1>Full text capture contract</h1>'+markup+'</body></html>';
await fs.mkdir(evidence,{recursive:true});
await fs.writeFile(path.join(evidence,'input.html'),html);
await fs.writeFile(path.join(evidence,'expected-values.json'),JSON.stringify(cases,null,2)+'\n');
const report={complete:false,sourceRevision:'8465a175e681837f22f9c0ebaff04f035299803d',cases:[],events:[]};
const browser=await chromium.launch({headless:true,executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--no-sandbox']});
report.events.push({event:'own-browser-launched',at:new Date().toISOString()});
try {
  const context=await browser.newContext({viewport:{width:1000,height:900}});
  const page=await context.newPage();
  await page.goto(pathToFileURL(path.join(evidence,'input.html')).href);
  for(const c of cases)if(c.kind==='textarea')await page.getByRole('textbox',{name:c.id,exact:true}).fill(c.value);
  const observe=async p=>p.evaluate(ids=>ids.map(id=>{const e=document.getElementById(id);return {id,value:e instanceof HTMLTextAreaElement?e.value:e.textContent}}),cases.map(c=>c.id));
  const live=await observe(page);
  report.live=live;
  if(!cases.every(c=>live.find(v=>v.id===c.id).value===c.value))throw Error('Live fixture differs from full declared input');
  for(const [name,module] of [['before',before],['candidate',candidate]]){
    const out=path.join(evidence,name,'roundtrip');
    await module.captureDesign(page,{out,title:'Full text roundtrip — '+name});
    const reopened=await context.newPage();
    await reopened.goto(pathToFileURL(path.join(out,'screen.html')).href);
    const values=await observe(reopened);
    for(const c of cases){const observed=values.find(v=>v.id===c.id).value;report.cases.push({version:name,id:c.id,kind:c.kind,expected:c.value,observed,exact:observed===c.value});}
    await reopened.screenshot({path:path.join(out,'reopened.png'),fullPage:true});
    await reopened.close();
  }
  report.originalLossReproduced=report.cases.some(c=>c.version==='before'&&!c.exact);
  report.candidateAllExact=report.cases.filter(c=>c.version==='candidate').every(c=>c.exact);
  report.complete=report.originalLossReproduced&&report.candidateAllExact;
} catch(error) {report.error={message:error.message,stack:error.stack};}
finally {await browser.close();report.events.push({event:'whole-own-browser-closed',at:new Date().toISOString()});}
await fs.writeFile(path.join(evidence,'roundtrip-report.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({complete:report.complete,beforeFailures:report.cases.filter(c=>c.version==='before'&&!c.exact).map(c=>c.id),candidateFailures:report.cases.filter(c=>c.version==='candidate'&&!c.exact).map(c=>c.id),error:report.error}));
if(!report.complete)process.exitCode=1;
