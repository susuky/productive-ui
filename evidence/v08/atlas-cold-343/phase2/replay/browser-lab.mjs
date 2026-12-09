import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {auditInterface} from './skill342/scripts/audit-interface.mjs';
import {measureWorkspace} from './skill342/scripts/measure-workspace.mjs';
import {enlargeText,observeEnlargedText,restoreText} from './skill342/scripts/text-enlargement.mjs';
const root='/home/nvidia/ping/productive-ui';
const own=root+'/.artifacts/atlas-cold-343/phase2', lab=own+'/lab', ev=root+'/evidence/v08/atlas-cold-343/phase2';
const req=createRequire(lab+'/package.json');
const {chromium}=req('playwright');
const ax=req('@axe-core/playwright'), AxeBuilder=ax.default??ax.AxeBuilder;
const summary=[], errors=[];
const save=(name,value)=>fs.writeFile(ev+'/'+name+'.json',JSON.stringify(value,null,2));
function run(argv){return new Promise(resolve=>{let stdout='',stderr='';const p=spawn(argv[0],argv.slice(1),{cwd:lab,env:process.env});p.stdout.on('data',v=>stdout+=v);p.stderr.on('data',v=>stderr+=v);p.on('close',exitCode=>resolve({argv,exitCode,stdout,stderr}));p.on('error',error=>resolve({argv,error:String(error)}));});}
const server=http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://127.0.0.1:26723');const file=path.join(lab,url.pathname);const bytes=await fs.readFile(file);res.setHeader('Content-Type',file.endsWith('.css')?'text/css':file.endsWith('.mjs')?'text/javascript':file.endsWith('.svg')?'image/svg+xml':'text/html');res.end(bytes);}catch{res.statusCode=404;res.end('Not found');}});
await new Promise(resolve=>server.listen(26723,'127.0.0.1',resolve));
let context;
try{
 const cli=await run([process.execPath,own+'/skill342/scripts/audit-page.mjs','http://127.0.0.1:26723/A/material-preview.html','--axe','--ready','#main','--viewport','320x740','--text-scale','2','--out',ev+'/audit-cli-first.json']);await save('audit-cli-first-run',cli);summary.push({step:'bundled-rendered-cli',exitCode:cli.exitCode});
 context=await chromium.launchPersistentContext(own+'/profile-lab',{executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,viewport:{width:1440,height:900},hasTouch:true,args:['--no-sandbox']});
 const page=context.pages()[0]??await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
 for(const variant of ['A','B']){
  const url='http://127.0.0.1:26723/'+variant+'/material-preview.html';await page.goto(url);await page.locator('#main').waitFor();await page.evaluate(()=>document.fonts.ready);
  const intent=JSON.parse(await fs.readFile(lab+'/intent-'+variant+'.json','utf8'));
  await page.screenshot({path:ev+'/material-'+variant+'-desktop.png'});
  const audit=await page.evaluate(auditInterface,{root:'body'});const axe=await new AxeBuilder({page}).analyze();await save('material-'+variant+'-baseline-audit',{audit,axe,workspace:await page.evaluate(measureWorkspace,{workspace:'#main',records:'.pui-record',text:'#record-title'})});
  await page.locator('[data-record="1"]').click();await page.locator('#edit-record').click();
  const before=await page.locator('#edit-meta').inputValue();const changed=before+' Corrected location: Shelf D3, confirmed by Maya at 10:20.';
  await page.locator('#edit-meta').fill(changed);await page.getByRole('button',{name:'Apply to preview',exact:true}).click();await page.locator('#edit-dialog').waitFor({state:'hidden'});
  const rendered=await page.locator('#record-meta').innerText();await page.locator('#edit-record').click();const reopened=await page.locator('#edit-meta').inputValue();await page.keyboard.press('Escape');const focus=await page.evaluate(()=>document.activeElement.id);await page.reload();await page.locator('[data-record="1"]').click();const reset=await page.locator('#record-meta').innerText();
  await save('material-'+variant+'-operation',{intent,expectedBefore:intent.examples[1].meta,before,changed,rendered,reopened,focusAfterEscape:focus,afterReload:reset,editExact:rendered===changed&&reopened===changed,documentedResetExact:reset===intent.examples[1].meta});
  for(const width of [390,320]){await page.setViewportSize({width,height:740});await page.reload();await page.screenshot({path:ev+'/material-'+variant+'-'+width+'.png'});}
  await page.setViewportSize({width:1440,height:900});
  summary.push({variant,baselineFindingCount:audit.findings.length,axeViolationIds:axe.violations.map(x=>x.id),editExact:rendered===changed&&reopened===changed,documentedResetExact:reset===intent.examples[1].meta});
 }
 for(const mode of ['A','B']){
  await page.setViewportSize({width:320,height:740});await page.goto('http://127.0.0.1:26723/A/material-preview.html');await page.locator('[data-record="1"]').tap();await page.locator('#edit-record').tap();const before=await page.locator('#edit-meta').inputValue();
  const enlargement=await page.evaluate(enlargeText,mode==='A'?2:{factor:2,includeRoot:false});const audit=await page.evaluate(auditInterface,{root:'#edit-dialog'});const axe=await new AxeBuilder({page}).include('#edit-dialog').analyze();await page.screenshot({path:ev+'/material-text200-'+mode+'-editor.png'});
  const changed=before+' Checked through text200 '+mode+'.';await page.locator('#edit-meta').fill(changed);await page.getByRole('button',{name:'Apply to preview',exact:true}).scrollIntoViewIfNeeded();await page.getByRole('button',{name:'Apply to preview',exact:true}).tap();const actual=await page.locator('#record-meta').innerText();const observed=await page.evaluate(observeEnlargedText,'after-apply');await save('material-text200-'+mode,{enlargement,audit,axe,expected:changed,actual,exact:actual===changed,afterInteraction:observed});summary.push({step:'text200-'+mode,root:enlargement.rootFontSize,complete:enlargement.complete,findings:audit.findings,axeViolationIds:axe.violations.map(x=>x.id),exact:actual===changed});await page.evaluate(restoreText);
 }
 const sourceCLI=own+'/tools/node_modules/impeccable/cli/bin/cli.js';
 for(const [name,args] of [['version',['--version']],['rules',['detect','--list-rules','--json']],['source',['detect','--json',lab+'/A/material-preview.html']],['source-sarif',['detect','--sarif',lab+'/A/material-preview.html']]]){
  const result=await run([process.execPath,sourceCLI,...args]);await save('source-engine-'+name,result);summary.push({step:'source-engine-'+name,exitCode:result.exitCode,stdoutBytes:result.stdout.length,stderr:result.stderr});
 }
 await save('browser-lab-summary',{summary,errors});console.log(JSON.stringify({summary,errors}));
} catch(e){await save('browser-lab-first-failure',{error:String(e),stack:e.stack,summary,errors});throw e;}
finally{if(context)await context.close();await new Promise(resolve=>server.close(resolve));}
