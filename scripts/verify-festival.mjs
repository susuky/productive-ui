import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
const skillDir=resolve(process.env.PRODUCTIVE_UI_SKILL_DIR||new URL('../skills/productive-ui/',import.meta.url).pathname);
const [{auditInterface},{measureWorkspace}]=await Promise.all([
 import(pathToFileURL(resolve(skillDir,'scripts/audit-interface.mjs')).href),
 import(pathToFileURL(resolve(skillDir,'scripts/measure-workspace.mjs')).href)
]);

const root=resolve('docs/studies/festival'), out=resolve(process.env.FESTIVAL_EVIDENCE_DIR||'.artifacts/v07-festival');
await mkdir(out,{recursive:true});
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.json':'application/json','.jpg':'image/jpeg'};
const server=createServer(async(req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(!pathname.startsWith('/productive-ui/studies/festival/')){res.writeHead(404);res.end();return;}
 const file=resolve(root,pathname.slice('/productive-ui/studies/festival/'.length)||'index.html');
 if(!file.startsWith(root+'/')){res.writeHead(404);res.end();return;}
 try{const bytes=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'text/plain'});res.end(bytes);}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=process.env.FESTIVAL_URL||'http://127.0.0.1:'+server.address().port+'/productive-ui/studies/festival/';
const launchOptions={headless:true,args:['--no-sandbox']};
if(process.env.BROWSER_CHANNEL!=='chromium'){
 if(process.env.BROWSER_EXECUTABLE)launchOptions.executablePath=process.env.BROWSER_EXECUTABLE;
 else launchOptions.channel='chrome';
}
const browser=await chromium.launch(launchOptions);
const report={started_utc:new Date().toISOString(),skill_directory:skillDir,browser:{version:browser.version(),channel:process.env.BROWSER_CHANNEL||'chrome',executable:process.env.BROWSER_EXECUTABLE||null},environment:{PRODUCTIVE_UI_SKILL_DIR:process.env.PRODUCTIVE_UI_SKILL_DIR||null,BROWSER_CHANNEL:process.env.BROWSER_CHANNEL||null,BROWSER_EXECUTABLE:process.env.BROWSER_EXECUTABLE||null},base,path:'/productive-ui/studies/festival/',viewports:[],checks:[],dialogFeedbackChecks:[],errors:[]};
const key='afterimage-day-2027';
const close=async p=>{await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('dialog').open);await p.evaluate(()=>new Promise(requestAnimationFrame));};
const dismiss=async p=>{if(await p.locator('#feedback').isVisible())await p.locator('#feedback-close').click();};
const screenshot=async(p,name)=>p.screenshot({path:out+'/'+name+'.jpg',type:'jpeg',quality:88});
const checkDialogFeedback=async(p,state)=>{
 const observation=await p.evaluate(()=>{
  const dialog=document.querySelector('#film-dialog'),feedback=dialog.querySelector('#feedback'),save=dialog.querySelector('[data-save]');
  const d=dialog.getBoundingClientRect(),f=feedback.getBoundingClientRect(),s=save.getBoundingClientRect();
  const controls=[save,...feedback.querySelectorAll('button')].filter(b=>b.getClientRects().length);
  return {viewport:{width:innerWidth,height:innerHeight},feedbackPosition:getComputedStyle(feedback).position,dialog:d.toJSON(),feedback:f.toJSON(),save:s.toJSON(),readableHeight:d.height-dialog.querySelector('.detail-footer').getBoundingClientRect().height,overlap:f.left<s.right&&f.right>s.left&&f.top<s.bottom&&f.bottom>s.top,controls:controls.map(b=>{const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {name:b.getAttribute('aria-label')||b.textContent.trim(),rect:r.toJSON(),fullyVisible:r.top>=Math.max(0,d.top)&&r.bottom<=Math.min(innerHeight,d.bottom)&&r.left>=Math.max(0,d.left)&&r.right<=Math.min(innerWidth,d.right),reachable:!!hit&&b.contains(hit)};})};
 });
 assert.equal(observation.feedbackPosition,'static','dialog feedback participates in layout');
 assert.equal(observation.overlap,false,'feedback does not overlap the primary save toggle');
 for(const control of observation.controls){assert.ok(control.fullyVisible,state+': '+control.name+' fits the modal viewport');assert.ok(control.reachable,state+': '+control.name+' receives its center hit');}
 report.dialogFeedbackChecks.push({state,...observation});
 return observation;
};

try{
 for(const [width,height] of [[1440,900],[390,844],[320,568]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text());});
  await p.goto(base);await p.locator('.film-card').last().waitFor();
  assert.equal(await p.locator('.film-card').count(),6);
  assert.equal(await p.locator('#plan-count').textContent(),'0');
  assert.ok(await p.locator('.details-button[aria-label]').evaluateAll(buttons=>buttons.every(b=>b.getAttribute('aria-label').startsWith('View film: '))));
  assert.ok(await p.locator('.save-button[aria-label]').evaluateAll(buttons=>buttons.every(b=>b.getAttribute('aria-label').includes(b.querySelector('span').textContent))));

  assert.ok(await p.locator('.film-art img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)));
  const geometry=await p.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,firstFilm:document.querySelector('.film-card').getBoundingClientRect().toJSON(),firstSave:document.querySelector('.film-card .save-button').getBoundingClientRect().toJSON()}));
  assert.ok(geometry.scrollWidth<=width,'no page overflow');
  await screenshot(p,'final-'+width);
  const auditDefault=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24});
  assert.deepEqual(auditDefault.findings,[],'default-state interface audit');
  const workspace=await p.evaluate(measureWorkspace,{workspace:'#film-grid',records:'.film-card',text:'.film-card h3'});
  for(const id of ['everyday','letters','city','colour','machines','frame']){
   await p.locator('.details-button[data-detail="'+id+'"]').click();
   assert.ok((await p.locator('#detail-title').textContent()).length>5);
   await p.locator('#close-dialog').click();
  }
  await p.locator('.site-header [data-view="plan"]').click();
  await p.getByRole('button',{name:'Explore the films'}).waitFor();
  await screenshot(p,'empty-'+width);
  await p.getByRole('button',{name:'Explore the films'}).click();
  await p.locator('.details-button[data-detail="everyday"]').click();
  assert.equal(await p.locator('#detail-title').textContent(),'The Shape of Everyday');
  await p.locator('dialog [data-save="everyday"]').click();
  assert.equal(await p.locator('dialog [data-save="everyday"]').getAttribute('aria-pressed'),'true');
  assert.ok((await p.locator('dialog [data-save="everyday"]').getAttribute('aria-label')).startsWith('In my day: '));
  assert.deepEqual(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),['everyday']);
  await checkDialogFeedback(p,'saved-first-film');await screenshot(p,'success-feedback-'+width);
  await dismiss(p);await screenshot(p,'detail-'+width);
  await close(p);
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.detail),'everyday','dialog restores opener identity');
  await p.locator('.details-button[data-detail="letters"]').click();
  assert.ok((await p.locator('.detail-conflict').textContent()).includes('The Shape of Everyday'));
  await p.locator('dialog [data-save="letters"]').click();await checkDialogFeedback(p,'saved-overlapping-film');await screenshot(p,'conflict-detail-feedback-'+width);await close(p);await dismiss(p);
  await p.locator('.site-header [data-view="plan"]').click();
  assert.equal(await p.locator('.plan-row').count(),2);
  assert.match(await p.locator('.conflict-panel h2').textContent(),/11:40–12:10 overlap\s*30 min/);
  await screenshot(p,'conflict-'+width);
  const auditActive=await p.evaluate(auditInterface,{root:'body',minTextPx:12,targetPx:24});
  assert.deepEqual(auditActive.findings,[],'active-state interface audit');
  await p.getByRole('button',{name:'Keep The Shape of Everyday',exact:true}).click();
  assert.equal(await p.locator('.plan-row').count(),1);
  assert.equal(await p.locator('.conflict-panel').count(),0);
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.detail),'everyday');
  await dismiss(p);await screenshot(p,'resolved-'+width);
  await p.getByRole('button',{name:'Back to programme'}).click();
  await p.locator('#room-filter').selectOption('Studio');
  assert.equal(await p.locator('.film-card').count(),2);
  await p.locator('.details-button[data-detail="letters"]').click();
  await close(p);assert.equal(await p.locator('#room-filter').inputValue(),'Studio');
  await p.locator('#room-filter').selectOption('all');
  assert.equal(await p.locator('.film-card').count(),6);
  await p.locator('.site-header [data-view="plan"]').click();
  await p.reload();
  assert.equal(await p.locator('.plan-row').count(),1);
  assert.equal(await p.locator('[data-planned="everyday"]').count(),1);
  await p.locator('[data-remove="everyday"]').click();
  assert.equal(await p.locator('.plan-row').count(),0);
  assert.ok(await p.getByRole('button',{name:'Explore the films'}).isVisible());
  await p.getByRole('button',{name:'Undo',exact:true}).click();
  assert.equal(await p.locator('.plan-row').count(),1);
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.detail),'everyday','undo restores useful focus');
  await dismiss(p);
  await p.locator('[data-planned="everyday"] a').click();
  await p.goBack();assert.equal(await p.locator('dialog').evaluate(el=>el.open),false);
  await p.goForward();assert.equal(await p.locator('dialog').evaluate(el=>el.open),true);
  for(let i=0;i<4;i++){await p.keyboard.press('Tab');assert.ok(await p.evaluate(()=>document.querySelector('dialog').contains(document.activeElement)),'native dialog traps keyboard focus');}
  await p.locator('#close-dialog').focus();await p.keyboard.press('Shift+Tab');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.save),'everyday','reverse Tab wraps to last modal control');
  await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.id),'close-dialog');
  await close(p);
  await p.getByRole('button',{name:'Back to programme'}).click();
  await p.locator('.details-button[data-detail="city"]').focus();await p.keyboard.press('Enter');
  await p.keyboard.press('Tab');
  if(await p.evaluate(()=>document.activeElement.id==='detail-content')){
   const region=await p.locator('#detail-content').evaluate(el=>({top:el.scrollTop,height:el.clientHeight,content:el.scrollHeight}));
   assert.ok(region.content>region.height,'the native keyboard stop is a scrollable reading region');
   await p.keyboard.press(region.top>0?'PageUp':'PageDown');
   await p.waitForFunction(top=>document.querySelector('#detail-content').scrollTop!==top,region.top);
   await p.keyboard.press('Tab');
  }
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.save),'city','keyboard reading continues to the real Save control');
  await p.keyboard.press('Enter');
  assert.equal(await p.locator('dialog [data-save="city"]').getAttribute('aria-pressed'),'true');
  await close(p);await dismiss(p);
  await p.evaluate(()=>{
   window.originalSetItem=Storage.prototype.setItem;window.failWrites=true;
   Storage.prototype.setItem=function(k,v){if(window.failWrites&&k==='afterimage-day-2027')throw new DOMException('Injected write failure','QuotaExceededError');return window.originalSetItem.call(this,k,v);};
  });
  await p.locator('.details-button[data-detail="frame"]').click();
  await p.locator('dialog [data-save="frame"]').click();
  assert.equal(await p.locator('dialog [data-save="frame"]').getAttribute('aria-pressed'),'false');
  assert.ok(await p.getByRole('button',{name:'Try again',exact:true}).isVisible());
  assert.equal(await p.locator('#plan-count').textContent(),'2');
  await checkDialogFeedback(p,'failed-write');
  await screenshot(p,'write-failure-'+width);
  await p.evaluate(()=>window.failWrites=false);
  await p.getByRole('button',{name:'Try again',exact:true}).click();
  assert.equal(await p.locator('dialog [data-save="frame"]').getAttribute('aria-pressed'),'true');
  await checkDialogFeedback(p,'retry-succeeded');await screenshot(p,'retry-success-'+width);
  await close(p);await dismiss(p);
  await p.evaluate(()=>Storage.prototype.setItem=window.originalSetItem);
  for(const id of ['everyday','letters','city','colour','machines','frame']){
   const b=p.locator('.film-card [data-save="'+id+'"]');
   if(await b.getAttribute('aria-pressed')==='false')await b.click();
  }
  await dismiss(p);await p.locator('.site-header [data-view="plan"]').click();
  assert.equal(await p.locator('.plan-row').count(),6);
  assert.equal(await p.locator('.conflict-pair').count(),2);
  assert.match(await p.locator('.conflict-panel').textContent(),/14:00–14:25 overlap\s*25 min/);
  await p.getByRole('button',{name:'Keep The Shape of Everyday',exact:true}).click();
  await p.getByRole('button',{name:'Keep A City, Unfinished',exact:true}).click();
  assert.equal(await p.locator('.plan-row').count(),4);
  assert.equal(await p.locator('.conflict-panel').count(),0);
  await dismiss(p);await screenshot(p,'my-day-'+width);
  await p.reload();assert.equal(await p.locator('.plan-row').count(),4);
  const finalIds=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  assert.deepEqual(finalIds.sort(),['city','everyday','frame','machines']);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  assert.deepEqual(errors,[]);
  const returned=await context.newPage();await returned.goto(base+'?view=plan');assert.equal(await returned.locator('.plan-row').count(),4);await returned.close();
  report.viewports.push({viewport:{width,height},geometry,workspace,auditDefault,auditActive,flow:'browse → details → save → overlap → keep one → return → reload → remove/undo → keyboard → failed-write retry → both overlap pairs → four-film saved day',savedIds:finalIds,errors});
  await context.close();
 }
 const offline=await browser.newContext({viewport:{width:390,height:844},offline:true}),p=await offline.newPage();
 await p.goto(pathToFileURL(root+'/index.html').href);
 assert.equal(await p.locator('.film-card').count(),6);
 assert.ok(await p.locator('.film-art img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)));
 await p.locator('.film-card [data-save="everyday"]').click();
 await p.reload();assert.equal(await p.locator('#plan-count').textContent(),'1');
 report.checks.push({name:'Offline file delivery',result:'Six films and original local SVG artworks load from file:// with networking disabled; saved choice survives reload.'});
 await offline.close();
 const recovery=await browser.newContext({viewport:{width:390,height:844}}),rp=await recovery.newPage();
 await rp.goto(base);await rp.locator('.film-card [data-save="everyday"]').click();
 await rp.addInitScript(()=>{window.failReads=true;const original=Storage.prototype.getItem;Storage.prototype.getItem=function(k){if(window.failReads&&k==='afterimage-day-2027')throw new Error('Injected read failure');return original.call(this,k);};});
 await rp.goto(base+'?view=plan');assert.ok(await rp.locator('.storage-error').isVisible());
 await rp.evaluate(()=>window.failReads=false);await rp.locator('[data-retry-load]').click();
 assert.equal(await rp.locator('[data-planned="everyday"]').count(),1);
 report.checks.push({name:'Saved-day read recovery',result:'Injected failed read shows retry; retry restores the previously saved film.'});
 await recovery.close();

 const focusContext=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce'}),fp=await focusContext.newPage();
 await fp.goto(base);
 await fp.evaluate(()=>{window.denySave=true;window.nativeWrite=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.denySave&&k==='afterimage-day-2027')throw new DOMException('Injected reviewer-path failure','QuotaExceededError');return window.nativeWrite.call(this,k,v);};});
 await fp.locator('.details-button[data-detail="everyday"]').click();
 await fp.locator('dialog [data-save="everyday"]').click();
 assert.equal(await fp.locator('#plan-count').textContent(),'0');
 await checkDialogFeedback(fp,'reviewer-path-denied-first-save');
 await screenshot(fp,'reviewer-path-failed-first-save-320');
 await fp.evaluate(()=>window.denySave=false);
 await fp.getByRole('button',{name:'Try again',exact:true}).click();
 assert.equal(await fp.locator('dialog [data-save="everyday"]').getAttribute('aria-pressed'),'true');
 await checkDialogFeedback(fp,'reviewer-path-first-save-retry');
 await screenshot(fp,'reviewer-path-retry-320');
 await fp.locator('dialog [data-save="everyday"]').click();
 assert.equal(await fp.locator('dialog [data-save="everyday"]').getAttribute('aria-pressed'),'false');
 await checkDialogFeedback(fp,'reviewer-path-toggle-during-success');
 await screenshot(fp,'reviewer-path-toggle-320');
 await fp.getByRole('button',{name:'Undo',exact:true}).click();
 assert.equal(await fp.locator('dialog [data-save="everyday"]').getAttribute('aria-pressed'),'true');
 await checkDialogFeedback(fp,'reviewer-path-undo');
 await close(fp);await dismiss(fp);
 await fp.locator('.details-button[data-detail="letters"]').click();await fp.locator('dialog [data-save="letters"]').click();
 await checkDialogFeedback(fp,'reviewer-path-overlap-success');
 await screenshot(fp,'reviewer-path-conflict-success-320');
 report.checks.push({name:'Post-review dialog feedback collision',result:'Exact320×568 first-save denial, retry, primary-toggle click while success is visible, Undo, and overlapping-film success all retain separate visible controls with correct center hits.'});
 await focusContext.close();
 report.status='passed';

}catch(error){report.status='failed';report.errors.push({message:error.message,stack:error.stack});console.error(error.stack);process.exitCode=1;}
finally{
 report.finished_utc=new Date().toISOString();
 await writeFile(out+'/verification.json',JSON.stringify(report,null,2));
 console.log(JSON.stringify({status:report.status,viewports:report.viewports.map(v=>({viewport:v.viewport,errors:v.errors,auditDefault:v.auditDefault,auditActive:v.auditActive})),checks:report.checks,errors:report.errors},null,2));
 await browser.close();await new Promise(r=>server.close(r));
}
