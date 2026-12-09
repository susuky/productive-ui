import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import {auditInterface as beforeAudit} from './before/audit-interface.mjs';
import {measureWorkspace as beforeMeasure} from './before/measure-workspace.mjs';
const root=process.cwd(),out=path.resolve(process.argv[2] || path.join(root,'.artifacts/top-layer-measurement-390/replay')); await fs.mkdir(out,{recursive:true});
const {auditInterface}=await import(pathToFileURL(path.join(root,'docs/reviews/v08/top-layer-measurement-390/candidate/skills/productive-ui/scripts/audit-interface.mjs')));
const {measureWorkspace}=await import(pathToFileURL(path.join(root,'docs/reviews/v08/top-layer-measurement-390/candidate/skills/productive-ui/scripts/measure-workspace.mjs')));
const {verifyMeasurementRegressions}=await import(pathToFileURL(path.join(root,'docs/reviews/v08/top-layer-measurement-390/candidate/scripts/verify-measurements.mjs')));
const checks=[];
const save=(n,v)=>fs.writeFile(path.join(out,n),JSON.stringify(v,null,2)+'\n');
const browser=await chromium.launch({executablePath:'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 const p=await browser.newPage({viewport:{width:390,height:844}});
 await p.setContent(await fs.readFile(path.join(root,'docs/reviews/v08/top-layer-measurement-390/cue-minimal.html'),'utf8'));
 await p.evaluate(()=>scrollTo(0,814));await p.locator('#open').click();
 const before={audit:await p.evaluate(beforeAudit,{root:'#editor'})};
 try{before.measure=await p.evaluate(beforeMeasure,{workspace:'.editor-body',text:'textarea'})}catch(e){before.measure={error:e.message}}
 await save('cue-minimal-before.json',before);
 const after={audit:await p.evaluate(auditInterface,{root:'#editor'}),measure:await p.evaluate(measureWorkspace,{workspace:'.editor-body',text:'textarea'})};
 await save('cue-minimal-after.json',after);
 assert.ok(before.audit.findings.some(x=>x.rule==='control-clipped-by-ancestor'&&x.selector==='#close'));
 assert.match(before.measure.error,/Workspace is not visible/);
 assert.ok(!after.audit.findings.some(x=>x.rule==='control-clipped-by-ancestor'));
 assert.ok(after.measure.workspace.visibleHeight>0);
 const bounds=await p.evaluate(()=>({scrollY,viewport:{width:innerWidth,height:innerHeight},nodes:['html','#editor','.editor-body','#close','#save'].map(selector=>{const e=document.querySelector(selector),b=e.getBoundingClientRect(),h=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return{selector,rect:b.toJSON(),modal:e.matches(':modal'),centerHit:h?.id,belongs:h===e||e.contains(h)}})}));
 await save('cue-minimal-bounds.json',bounds);
 await p.screenshot({path:path.join(out,'cue-minimal-after.png')});
 await p.locator('#close').click();assert.equal(await p.locator('#editor').isVisible(),false);
 await p.locator('#open').click();await p.locator('#save').click();assert.equal(await p.locator('#editor').isVisible(),false);
 checks.push({name:'Unchanged Cue minimal UI: original false clipping and invisible-workspace reproduced, repaired tools report actual geometry; real Close and Save work',pass:true});
 await p.close();
 await verifyMeasurementRegressions(browser,async(name,task)=>{try{await task();checks.push({name,pass:true});console.log('PASS',name)}catch(error){checks.push({name,pass:false,error:error.stack});throw error}});
 await save('result.json',{checks,passed:checks.filter(x=>x.pass).length,failed:checks.filter(x=>!x.pass).length});
 console.log(JSON.stringify({passed:checks.length,failed:0}));
} catch(error){await save('first-failure.json',{error:error.stack,checks});process.exitCode=1;console.error(error.stack)} finally {await browser.close();console.log('BROWSER_CLOSED');}
