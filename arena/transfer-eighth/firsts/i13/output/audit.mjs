import {test,shot,viewports} from './base.mjs';
import {writeFile} from 'node:fs/promises';
import {auditInterface} from '../guide/scripts/audit-interface.mjs';
import {enlargeText,restoreText} from '../guide/scripts/text-enlargement.mjs';
import AxeBuilder from '@axe-core/playwright';
const reports=[];
async function run(p,state,zoom=true){
  const inspect=async name=>{
    const audit=await p.evaluate(auditInterface);
    const overflow=await p.evaluate(()=>Array.from(document.querySelectorAll('body,.top,main,#list,#board,.keys,dialog,.fields,.row,.tools,.sign,.current,.pair')).filter(el=>el.offsetWidth&&el.clientWidth+1<el.scrollWidth).map(el=>[el.id||el.className||el.tagName,el.clientWidth,el.scrollWidth]));
    reports.push({state,name,audit,overflow});
    const findings=audit.findings||[];
    console.log(state,name,'overflow',overflow.slice(0,2),'findings',findings.length,JSON.stringify(findings.slice(0,1)).slice(0,320));
  }
  await inspect('base');
  const axe=await new AxeBuilder({page:p}).analyze();
  const violations=axe.violations.map(({id,nodes})=>[id,nodes.map(n=>n.target)]);
  console.log('axe',state,JSON.stringify(violations).slice(0,400));
  reports.push({state,violations});
  if(zoom)for(const includeRoot of [true,false]){
    await p.evaluate(enlargeText,includeRoot?2:{factor:2,includeRoot});
    await inspect('200% root='+includeRoot);
    if(state==='call320'&&includeRoot)await shot(p,'zoom320');
    await p.evaluate(restoreText);
  }
}
await test(async make=>{
 for(const dims of viewports){
   const p=await make(dims),w=dims[0];
   await run(p,'call'+w);
   await p.locator("#go").click(); await run(p,"called"+w,false);await p.locator("#undo").click();await run(p,"undo"+w,false);
   if(w<500){await p.locator('#switch').tap();await run(p,'sheet'+w)}
   await p.locator('[data-edit="17"].pencil').click();
   await run(p,'edit'+w);
   await p.keyboard.press('Escape');
   await p.locator('#file').click();
   await run(p,'files'+w);
   await p.context().close();
   await writeFile('output/audit.json',JSON.stringify(reports,null,2));
 }
});
