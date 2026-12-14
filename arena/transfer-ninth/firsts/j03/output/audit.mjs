import {run,example} from './browser.mjs';
import AxeBuilder from '@axe-core/playwright';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import fs from 'node:fs';
const name=process.argv[2]||'first';
await run(async ({page,id,width,mobile,shot,paste,press})=>{
 await page.reload();await page.locator('canvas').waitFor();await paste(example);
 const check=async (root,label)=>{
   const summary=await page.evaluate(auditInterface,{root});
   const axe=await new AxeBuilder({page}).include(root).analyze();
   const data={...summary,violations:axe.violations.map(v=>[v.id,v.nodes.map(n=>[n.target,n.failureSummary])])};
   console.log(label,width,'issues',summary.findings.length,data.violations.map(v=>v[0]),summary.findings.slice(0,3));
   fs.writeFileSync('output/'+name+'-'+label+'-'+width+'.json',JSON.stringify(data,null,2));
 };
 await press(id('export-button'));await check('[data-testid=export-dialog]','export');
 await press(id('preview-svg'));const modal=id('svg-preview');await modal.waitFor();
 await modal.locator('select').last().selectOption('backticks');
 await check('dialog[open]','preview');
 for(const includeRoot of [true,false]){
   const m=await page.evaluate(enlargeText,includeRoot?2:{factor:2,includeRoot:false});
   const geometry=await modal.evaluate(el=>[el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight,...[...el.querySelectorAll('button,select')].map(b=>[b.innerText.slice(0,12),getComputedStyle(b).fontSize,b.offsetWidth,b.scrollWidth,b.offsetTop,b.offsetLeft])]);
   console.log('double',includeRoot,m.fontMismatchCount,geometry);
   if(width===320&&includeRoot)await shot(name+'-enlarged');
   if(mobile && width===320){
     const [down]=await Promise.all([page.waitForEvent('download'),id('download-svg').tap()]);
     console.log('200% download',includeRoot,down.suggestedFilename());
   }
   await page.evaluate(restoreText);
 }
 await press(modal.getByRole('button',{name:/close/i}));
 await press(id('view-button'));await press(page.getByText('[go dark]'));await press(id('export-button'));await press(id('preview-svg'));
 await check('dialog[open]','dark');
 if(width===390) await shot(name+'-dark');
});
