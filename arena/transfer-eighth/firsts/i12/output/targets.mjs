import {run,dims} from './harness.mjs';
import {AxeBuilder} from '@axe-core/playwright';
await run(async open=>{
 const p=await open(dims[2],"#fixtures/workshop.sqlite");
 const text=async()=>console.log("header",JSON.stringify(await p.locator('h1').innerText()),await p.evaluate(()=>document.documentElement.scrollWidth));
 await text();await p.addStyleTag({content:'.grid .header h1{display:block}.grid .header h1 span{position:static;display:inline-block;width:0;height:0}'});await text();
 const checks=await new AxeBuilder({page:p}).analyze(); console.log(JSON.stringify(checks.violations.map(v=>v.nodes.map(n=>[n.html,n.failureSummary]))));
 await p.locator('#switcher').evaluate(e=>{e.removeAttribute('aria-label');e.insertAdjacentHTML('afterbegin','<span style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden">Switch queries</span>')});
 console.log('changed',(await new AxeBuilder({page:p}).analyze()).violations.map(v=>v.id));
});
