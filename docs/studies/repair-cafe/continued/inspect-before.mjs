import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
import path from 'node:path';
import { auditInterface } from './.agents/skills/productive-ui/scripts/audit-interface.mjs';
import { measureWorkspace } from './.agents/skills/productive-ui/scripts/measure-workspace.mjs';
const root = '/tmp/productive-ui-v08-novice/repair-cafe-continued';
const evidence = path.join(root, 'evidence');
await mkdir(evidence,{recursive:true});
await mkdir(path.join(root,'baseline/assets'),{recursive:true});
for (const f of ['index.html','assets/app.js','assets/style.css']) await cp(path.join(root,f),path.join(root,'baseline',f));
const server=createServer(async(req,res)=>{try {let p=new URL(req.url,'http://localhost').pathname; const file=path.join(root,p==='/'?'index.html':p); const body=await readFile(file);res.setHeader('content-type',file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'application/octet-stream');res.end(body);}catch{res.statusCode=404;res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;
const fixture=JSON.parse(await readFile(path.join(root,'entered-work.json'),'utf8'));
fixture.origins[0].origin=url;
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
const report={screens:[],actions:[],consoleErrors:[],measurements:{},audits:{},fixtureNote:JSON.parse(fixture.origins[0].localStorage[0].value).sessions.find(s=>s.id==='s4').notes};
try {
 for (const [name,width,height] of [['desktop',1440,1000],['phone',390,844],['narrow',320,740],['short',390,500]]) {
  const context=await browser.newContext({viewport:{width,height},storageState:fixture});
  const page=await context.newPage();page.on('pageerror',e=>report.consoleErrors.push(e.message));
  await page.goto(url);await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:path.join(evidence,'before-'+name+'.png')});
  report.screens.push('evidence/before-'+name+'.png');
  report.measurements[name]=await page.evaluate(measureWorkspace,{workspace:'.workspace',records:'.session',text:'.session h3'});
  report.audits[name]=await page.evaluate(auditInterface,{root:'body'});
  await page.getByRole('button',{name:'Edit Chairs, stools & small fixes',exact:true}).click();
  await page.screenshot({path:path.join(evidence,'before-'+name+'-editor.png')});
  report.audits[name+'-editor']=await page.evaluate(auditInterface,{root:'#editor'});
  if(name==='phone'||name==='short'){
    await page.locator('#session-details summary').click();
    await page.locator('#notes').scrollIntoViewIfNeeded();
    report.actions.push({viewport:name,action:'Open session editor then expand Session details & notes to read the entered handover note',actualNote:await page.locator('#notes').inputValue()});
    await page.screenshot({path:path.join(evidence,'before-'+name+'-notes.png')});
  }
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  if(name==='phone'){
    await page.getByLabel('Filter by volunteer').selectOption('p4');
    report.actions.push({action:'Filter by Elliot Green',visibleSessions:await page.locator('.session h3').allTextContents()});
    await page.reload();
    report.actions.push({action:'Reload filtered agenda',filterAfterReload:await page.getByLabel('Filter by volunteer').inputValue(),visibleSessions:await page.locator('.session h3').allTextContents()});
    await page.getByRole('button',{name:'Edit Chairs, stools & small fixes',exact:true}).click();
    await page.locator('#session-details summary').click();
    await page.locator('#notes').fill(report.fixtureNote+' Checked clamps on arrival.');
    await page.getByRole('button',{name:'Save changes',exact:true}).click();
    await page.reload();
    await page.getByRole('button',{name:'Edit Chairs, stools & small fixes',exact:true}).click();
    await page.locator('#session-details summary').click();
    report.actions.push({action:'Edit note, save, reload, reopen',actualNote:await page.locator('#notes').inputValue()});
    await page.getByRole('button',{name:'Cancel',exact:true}).click();
    await page.getByRole('button',{name:'↶ Undo',exact:true}).click();
    report.actions.push({action:'Undo note edit',saved:await page.evaluate(()=>JSON.parse(localStorage.getItem('mend-saturday-plan-v1')).sessions.find(s=>s.id==='s4'))});
  }
  await context.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
await writeFile(path.join(evidence,'baseline-observations.json'),JSON.stringify(report,null,2));
const copied='/home/nvidia/ping/productive-ui/.artifacts/v08/novice-continued';
await mkdir(copied,{recursive:true});
for(const f of ['before-desktop.png','before-phone.png','before-narrow.png','before-short.png','before-phone-editor.png','before-short-editor.png','before-phone-notes.png','before-short-notes.png']) await cp(path.join(evidence,f),path.join(copied,f));
console.log(JSON.stringify({status:'complete',evidence,actions:report.actions,measurements:report.measurements,auditFindings:Object.fromEntries(Object.entries(report.audits).map(([k,v])=>[k,v.findings])),consoleErrors:report.consoleErrors},null,2));