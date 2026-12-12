import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText, restoreText} from '../guide/scripts/text-enlargement.mjs';
import path from 'node:path';
import fs from 'node:fs';
const b=await chromium.launch();
const ctx=await b.newContext(),p=await ctx.newPage();
const errors=[];
p.on('pageerror',e=>errors.push(e.message));
p.setDefaultTimeout(1700);
const capture=async(name)=>{
  await p.screenshot({path:'checks/'+name+'.png'});
  const audit=await p.evaluate(auditInterface);
  const axe=await new AxeBuilder({page:p}).analyze();
  fs.writeFileSync('checks/'+name+'-audit.json',JSON.stringify([audit,axe.violations]));
  console.log(name,JSON.stringify(axe.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target])),JSON.stringify(audit.findings.slice(0,2)),audit.findings.length);
}
try{
for(const width of [1350,390,320]){
  await p.setViewportSize({width,height:width===320?500:790});
  await p.goto('file://'+path.resolve('app/index.html'));
  await capture('base'+width);
  if (width<1000) await p.click('#chapters');
  await capture('chapters'+width);
  await p.click('#tree button[data-line="34"]');
  await p.click('#bookmark');
  if(width===320) await capture('dialog'+width);
  await p.fill('#markName','Evening notes');
  await p.click('#commit');
  await p.click('#readbutton');
  if(width===390) await capture('reader'+width);
  await p.click('#more');
  await p.click('#nightbutton');
  if(width===320) await capture('night'+width);
  if(width<1000) await p.click('#chapters');
  for (const factor of [2,{factor:2,includeRoot:false}]){
     await p.evaluate(enlargeText,factor);
     console.log(width,JSON.stringify(factor),await p.evaluate(()=>[document.body.scrollWidth,navbar.scrollWidth,outline.scrollWidth,outline.clientWidth]));
     if(width===320) await p.screenshot({path:'checks/text'+typeof factor+'.png'});
     await p.evaluate(restoreText);
  }
}
} finally {console.log('errors',errors);await b.close()}

