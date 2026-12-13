import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import {once} from 'node:events';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import {AxeBuilder} from '@axe-core/playwright';
export async function start(run){
 const server=http.createServer((req,res)=>{
  const name=req.url.replace('/analysis/deep/','')||'index.html'
  if(!['index.html','model.js','app.js','plot.js','app.css'].includes(name)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',({html:'text/html',css:'text/css',js:'text/javascript'})[name.split('.').pop()]+';charset=utf-8')
  res.end(fs.readFileSync('site/'+name))
 });
 server.listen(0,"127.0.0.1");await once(server,'listening');
 const url='http://127.0.0.1:'+server.address().port+'/analysis/deep/'
 const browser=await chromium.launch({args:['--disable-gpu']});
 const errors=[]
 async function page(width=1366,height=768,touch=false){
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})
  const p=await context.newPage();p.setDefaultTimeout(2600);
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  p.on('request',req=>{if(!req.url().startsWith(url)&&!req.url().startsWith('blob:'))errors.push(req.url())})
  await p.goto(url);await p.waitForSelector('#plot svg')
  return p
 }
 try{await run(page);if(errors.length)throw Error(errors.join('\n'))}
 finally{await browser.close();server.close()}
}
export async function shot(p,name,fullPage=false){await p.screenshot({path:'output/'+name+'.png',fullPage})}
export async function audit(p,name,axe=true){
 const report=await p.evaluate(auditInterface);
 const out=axe?(await new AxeBuilder({page:p}).analyze()).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>[n.target,n.failureSummary])})):[];
 fs.writeFileSync('output/'+name+'-audit.json',JSON.stringify({report,out},null,2));
 const findings=report.findings||[];
 console.log(name,'findings',findings.length,'axe',out.map(v=>[v.id,v.nodes.length]),'overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
 if(findings.length)console.log(findings[0]);
}
export async function large(p,root,name){
 await p.evaluate(enlargeText,root?2:{factor:2,includeRoot:false});
 await audit(p,name,false);await shot(p,name,true);
 await p.evaluate(restoreText)
}
