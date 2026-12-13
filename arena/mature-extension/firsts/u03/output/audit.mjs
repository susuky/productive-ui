import {run,upload,shot} from './run.mjs';
import {writeFile,mkdir} from 'node:fs/promises';
import {AxeBuilder} from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
const label=process.argv[2];
const file=process.argv[3]||'output/third/transfer.json';
await mkdir('output/'+label);
const snap=(p,name)=>shot(p,label+'/'+name);
const keep=(name,data)=>writeFile('output/'+label+'/'+name+'.json',JSON.stringify(data));
async function examine(p,name,scope,zoom=false){
  const test=await p.evaluate(auditInterface,{root:scope});
  const axe=await new AxeBuilder({page:p}).include(scope).analyze();
  console.log(name,'audit',test.findings.length,'axe',axe.violations.map(i=>i.id+':'+i.nodes.length).join(','));
  if(test.findings.length)console.log(JSON.stringify(test.findings.slice(0,3)));
  await keep(name,{scope,test,axe});await snap(p,name);
  if(zoom)for(const [suffix,options] of [['root',2],['fixed',{factor:2,includeRoot:false}]]){
    const text=await p.evaluate(enlargeText,options);
    const result=await p.evaluate(auditInterface,{root:scope});
    console.log(name,suffix,result.findings.length,JSON.stringify(result.findings.slice(0,2)));
    await keep(name+'-'+suffix,{text,result});await snap(p,name+'-'+suffix);await p.evaluate(restoreText);
  }
}
await run(async open=>{
  for(const [w,h] of [[320,448],[390,555],[1300,760]]){
    const p=await open('site/index.html',w,h,w<500);
    await examine(p,'toolbar-'+w,'#navbar',w===320);
    await p.click('#versions-button');await examine(p,'empty-'+w,'#versions',w===320);
    await upload(p,'#import',file);await p.waitForSelector('#replace');
    await examine(p,'review-'+w,'#import-review',w===320);
    await p.click('#replace');await p.click('#versions-button');
    await examine(p,'versions-'+w,'#versions',w!==390);
    if(w<500){await p.locator('.record').last().click();await examine(p,'compare-'+w,'#versions',w===320);}
    await p.click('#close-versions');await p.click('#savebutton');await examine(p,'download-'+w,'#menu',w===320);
    await p.click('#close-menu');
    if(w===1300){await p.click('#nightbutton');await p.click('#versions-button');await examine(p,'night-'+w,'#versions');}
  }
});
