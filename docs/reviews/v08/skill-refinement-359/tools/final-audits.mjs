import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {auditInterface} from '../after/scripts/audit-interface.mjs';
const root='/home/nvidia/ping/productive-ui',out=root+'/evidence/v08/skill-refinement-359/final-audits';
fs.mkdirSync(out,{recursive:true});
const input=JSON.parse(fs.readFileSync(root+'/.artifacts/skill-refinement-359/original-full-day-with-pending.json','utf8'));
const browser=await chromium.connectOverCDP('http://127.0.0.1:26969');
const result={input,cases:[]};
try{
 for(const width of [1440,390,320]){
  const context=await browser.newContext({viewport:{width,height:width===1440?1000:844},hasTouch:width<500});
  try{
   const page=await context.newPage();await page.goto('http://127.0.0.1:26960/soundings-after/');
   await page.waitForFunction(()=>window.soundingsSnapshot);
   for(const phase of ['reading','editing']){
    if(phase==='editing')await page.getByRole('button',{name:'Edit note',exact:true}).click();
    const item={width,phase};result.cases.push(item);
    item.state=await page.evaluate(()=>window.soundingsSnapshot());
    item.geometry=await page.evaluate(()=>({
     viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio,clientWidth:document.documentElement.clientWidth},
     documentWidth:document.documentElement.scrollWidth,
     heading:document.querySelector('h1').textContent,
     headingTextRects:(()=>{const r=document.createRange();r.selectNodeContents(document.querySelector('h1'));return [...r.getClientRects()].map(x=>x.toJSON());})(),
     note:document.querySelector('#note-body').textContent,
     editor:document.querySelector('#note-editor').value,
     axes:[...document.querySelectorAll('#plot text')].map(x=>({text:x.textContent,font:getComputedStyle(x).fontSize,rect:x.getBoundingClientRect().toJSON()}))
    }));
    item.rendered=await page.evaluate(auditInterface,{root:'body'});
    item.axe=await new AxeBuilder({page}).analyze();
    assert.equal(item.geometry.documentWidth,item.geometry.viewport.clientWidth);
    assert.equal(item.geometry.note,input.records[0].note);
    if(phase==='editing')assert.equal(item.geometry.editor,input.records[0].note);
    assert.equal(item.rendered.findings.length,0);
    assert.equal(item.axe.violations.length,0);
    await page.screenshot({path:out+'/'+width+'-'+phase+'.png',fullPage:false});
    item.passed=true;
   }
  }finally{await context.close();}
 }
 console.log(JSON.stringify(result.cases.map(x=>({width:x.width,phase:x.phase,passed:x.passed,renderedFindings:x.rendered.findings.length,axeViolations:x.axe.violations.length})),null,2));
}catch(error){result.error=error.stack;process.exitCode=1;console.error(error.stack);}
finally{await browser.close();fs.writeFileSync(out+'/results.json',JSON.stringify(result,null,2));}
