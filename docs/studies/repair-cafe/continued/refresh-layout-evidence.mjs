import {chromium} from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import {createServer} from 'node:http';import {readFile,writeFile,cp} from 'node:fs/promises';import path from 'node:path';
import {auditInterface} from './.agents/skills/productive-ui/scripts/audit-interface.mjs';
import {measureWorkspace} from './.agents/skills/productive-ui/scripts/measure-workspace.mjs';
const root='/tmp/productive-ui-v08-novice/repair-cafe-continued',out=root+'/evidence',copies='/home/nvidia/ping/productive-ui/.artifacts/v08/novice-continued';
const fixture=JSON.parse(await readFile(root+'/entered-work.json','utf8'));
const server=createServer(async(req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;const f=path.join(root,p==='/'?'index.html':p);res.setHeader('content-type',f.endsWith('.css')?'text/css':f.endsWith('.js')?'text/javascript':f.endsWith('.png')?'image/png':'text/html');res.end(await readFile(f));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;fixture.origins[0].origin=url;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const report={checks:[],audits:{},measurements:{},consoleErrors:[],startedAt:new Date().toISOString()};
const capture=async(page,name)=>{await page.screenshot({path:out+'/'+name+'.png'});await cp(out+'/'+name+'.png',copies+'/'+name+'.png');};
try{
 for(const [name,width,height] of [['desktop',1440,1000],['phone',390,844],['narrow',320,740],['short',390,500]]){
 const ctx=await browser.newContext({viewport:{width,height},storageState:fixture});const page=await ctx.newPage();page.on('pageerror',e=>report.consoleErrors.push(e.message));await page.goto(url);await page.evaluate(()=>document.fonts.ready);
 await capture(page,'after-'+name);report.audits[name]=await page.evaluate(auditInterface,{root:'body'});report.measurements[name]=await page.evaluate(measureWorkspace,{workspace:'.workspace',records:'.session',text:'.session h3'});
 if(name!=='desktop'){
  await page.locator('[data-notes="s4"]').click();await page.locator('[data-id="s4"]').evaluate(el=>el.scrollIntoView({block:'center'}));await capture(page,'after-'+name+'-notes');
  report.audits[name+'-notes']=await page.evaluate(auditInterface,{root:'body'});
  await page.getByLabel('Filter by volunteer').selectOption('p4');await page.reload();
  const fit=await page.locator('#filter').evaluate(el=>{const style=getComputedStyle(el),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');ctx.font=style.font;return {selected:el.options[el.selectedIndex].text,labelWidth:ctx.measureText(el.options[el.selectedIndex].text).width,controlWidth:el.getBoundingClientRect().width};});
  report.checks.push({name:name+': full Elliot Green label fits with native arrow and padding',pass:fit.selected==='Elliot Green'&&fit.controlWidth>fit.labelWidth+42,detail:fit});
  report.checks.push({name:name+': open note and volunteer remain after reload',pass:await page.locator('#notes-s4').isVisible()&&(await page.getByLabel('Filter by volunteer').inputValue())==='p4'});
  if(name==='phone'){await capture(page,'after-phone-filtered');await capture(page,'after-phone-restored');}
 }
 await ctx.close();
 }
 const ctx=await browser.newContext({viewport:{width:390,height:844}});const file=await ctx.newPage();
 await file.addInitScript(value=>{if(!localStorage.getItem('mend-saturday-plan-v1'))localStorage.setItem('mend-saturday-plan-v1',value);},fixture.origins[0].localStorage[0].value);
 await file.goto('file://'+root+'/index.html');await file.locator('[data-notes="s4"]').click();await file.getByLabel('Filter by volunteer').selectOption('p4');await file.reload();await capture(file,'after-file-open-phone');await ctx.close();
 const sheet=await browser.newPage({viewport:{width:1280,height:1530}});await sheet.goto('file://'+out+'/comparison.html');await sheet.screenshot({path:out+'/comparison-sheet.png',fullPage:true});await cp(out+'/comparison-sheet.png',copies+'/comparison-sheet.png');
 report.status=report.checks.every(c=>c.pass)&&!report.consoleErrors.length&&Object.values(report.audits).every(a=>!a.findings.length)?'passed':'failed';
}finally{await browser.close();await new Promise(r=>server.close(r));report.ownedServerClosed=true;report.completedAt=new Date().toISOString();await writeFile(out+'/final-layout-check.json',JSON.stringify(report,null,2));}
console.log(JSON.stringify({status:report.status,checks:report.checks,consoleErrors:report.consoleErrors,auditFindings:Object.fromEntries(Object.entries(report.audits).map(([k,v])=>[k,v.findings])),measurements:report.measurements},null,2));if(report.status!=='passed')process.exitCode=1;