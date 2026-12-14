import { chromium } from 'playwright';
import {readFileSync,writeFileSync} from 'node:fs';
import {createServer} from 'node:http';
import AxeBuilder from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
export const sizes=[[1440,900],[390,640],[320,480]];
export const prefix=process.argv[2]||'first';
export const log=(...args)=>console.log(...args);
const http=createServer((req,res)=>{
  const file=req.url.split('/').pop()||'index.html';
  if(!['index.html','pool.css','meet.js','app.js','entries.csv','meet.json'].includes(file)){res.writeHead(404).end();return}
  res.setHeader('content-type',({'html':'text/html','css':'text/css','js':'text/javascript','json':'application/json','csv':'text/csv'})[file.split('.').pop()]+';charset=utf-8');
  res.end(readFileSync('site/'+file));
});
await new Promise(resolve=>http.listen(0,'127.0.0.1',resolve));
export const origin='http://127.0.0.1:'+http.address().port,url=origin+'/local/meet/index.html';
export const browser=await chromium.launch({args:['--disable-gpu']});
export const errors=[];
export async function fresh(w,h,go=true){
  const mobile=w<800;
  const context=await browser.newContext({locale:'en-US',deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile,viewport:{width:w,height:h}});
  await context.route('**/*',route=>{
    const req=route.request().url();
    if(req.startsWith(origin+'/'))return route.continue();
    errors.push('Outside '+req);return route.abort();
  });
  const page=await context.newPage();
  page.on('pageerror',e=>{errors.push(e.message);log(e.stack)});
  page.setDefaultTimeout(3000);
  if(go){await page.goto(url);await page.waitForSelector('#pool .row')}
  return page;
}
export async function capture(page,name){
  await page.screenshot({path:'output/'+prefix+'-'+name+'.png'});
}
export async function audit(p,name,enlarge=false){
  const info=await p.evaluate(()=>({css:[innerWidth,innerHeight],dpr:devicePixelRatio,locale:navigator.language,touch:navigator.maxTouchPoints,scroll:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight}));
  const report=await p.evaluate(auditInterface);
  const axe=await new AxeBuilder({page:p}).analyze();
  const enlarged=[];
  if(enlarge)for(const args of [2,{factor:2,includeRoot:false}]){
    const e=await p.evaluate(enlargeText,args);
    const a=await p.evaluate(auditInterface);
    enlarged.push({args,e,a});
    await capture(p,name+'-'+(args===2?'root':'fixed'));
    await p.evaluate(restoreText);
  }
  const why=report=>[...new Set(report.findings.map(f=>f.rule))];
  log(name,JSON.stringify(info),'audit',JSON.stringify(why(report)),'axe',JSON.stringify(axe.violations.map(e=>e.id)),'2x',JSON.stringify(enlarged.map(e=>why(e.a))));
  writeFileSync('output/'+prefix+'-'+name+'.json',JSON.stringify({info,report,violations:axe.violations,enlarged},null,2));
}
export async function finish(){await browser.close();http.close();log('Page or network errors',errors)}
