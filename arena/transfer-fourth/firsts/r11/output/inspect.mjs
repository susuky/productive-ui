import {run,fixture,key} from './lab.mjs';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import AxeBuilder from '@axe-core/playwright';
import {writeFile} from 'node:fs/promises';
const tag=process.argv[2]||'';
await run(async open=>{
 const p=await open();
 async function look(name,axe=true){
   const file='output/'+tag+name;
   await p.screenshot({path:file+'.png'});
   const a=await p.evaluate(auditInterface);
   const v=axe?(await new AxeBuilder({page:p}).analyze()).violations:[];
   console.log(name,JSON.stringify(a.observed),a.findings.length,JSON.stringify(a.findings.slice(0,2)),JSON.stringify(v.map(x=>[x.id,x.nodes[0].target,x.nodes[0].failureSummary])));
   await writeFile(file+'.json',JSON.stringify({audit:a,axe:v},null,2));
 }
 await look('welcome');
 await p.locator('#sample').tap();
 await p.waitForSelector('li');
 await look('small');
 await p.getByRole('button',{name:/開啟.*C111/}).tap();
 await look('dialog');
 await p.locator('#dismiss').tap();
 await p.locator('#files').tap();
 await look('manager');
 await p.keyboard.press('Escape');
 await p.setViewportSize({width:390,height:844});
 await look('phone');
 await p.selectOption('#session','all');
 await p.fill('#query','李佳怡');
 await look('duplicates');
 await p.fill('#query','沒有');
 await look('zero');
 await p.reload();
 await p.locator('#reset').tap();
 await p.selectOption('#session','下午');
 await p.setViewportSize({width:1366,height:800});
 await look('wide');
 for (const w of [1024,801,390,320]){
   await p.setViewportSize({width:w,height:568});
   await look('w'+w,false);
   for(const includeRoot of [false,true]){
     await p.evaluate(enlargeText,includeRoot?2:{factor:2,includeRoot:false});
     await look('text'+w+includeRoot,false);
     await p.evaluate(restoreText);
   }
 }
});
