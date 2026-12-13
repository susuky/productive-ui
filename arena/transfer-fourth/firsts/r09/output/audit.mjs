import {check,shot} from './serve.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import {AxeBuilder} from '@axe-core/playwright';
import fs from 'node:fs';
let tag=process.argv[2]||'audit';
const log={};
await check(async({page:p})=>{
 const test=async(id,{axe=true,capture=true}={})=>{
   await p.waitForTimeout(125);
   const audit=await p.evaluate(auditInterface,{root:'body',targetPx:24,minTextPx:12});
   const violations=axe?(await new AxeBuilder({page:p}).analyze()).violations:[];
   const geometry=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,innerHeight,document.documentElement.scrollHeight,document.querySelector('#map').clientHeight]);
   log[id]={audit,violations,geometry};
   console.log(id,geometry,'findings',audit.findings.length,'axe',violations.map(v=>[v.id,v.nodes[0]?.target,v.nodes.length]));
   if(capture) await shot(p,tag+'-'+id);
 };
 await test('cold');
 await p.click('#example');await p.waitForSelector('.record');
 await test('selected');
 await p.click('#home');await test('all');
 await p.locator('.badge').nth(3).click();
 await test('active');
 for(const [width,height] of [[390,844],[320,568]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(220);
  await p.click('#cancel');await p.click('#home');
  await test('phone'+width);
  await p.locator('.badge').nth(3).click(); await test('edit'+width);
  if(width===320){
    for (const mode of [2,{factor:2,includeRoot:false}]) {
      const id=mode===2?'double':'fixed';
      log[id+'sizes']=await p.evaluate(enlargeText,mode);
      await test(id,{axe:false});
      await p.evaluate(restoreText);
    }
  }
 }
 fs.writeFileSync('output/'+tag+'.json',JSON.stringify(log,null,2));
 for (const key of ['active','all','phone320','fixed']){
  console.log(key,log[key].audit.findings.slice(0,7));
 }
});
