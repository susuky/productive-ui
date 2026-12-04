import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, cp, readdir } from 'node:fs/promises';
import path from 'node:path';
import { auditInterface } from './.agents/skills/productive-ui/scripts/audit-interface.mjs';
import { measureWorkspace } from './.agents/skills/productive-ui/scripts/measure-workspace.mjs';
const root='/tmp/productive-ui-v08-novice/repair-cafe-continued',out=root+'/evidence',copies='/home/nvidia/ping/productive-ui/.artifacts/v08/novice-continued';
await mkdir(out+'/downloads',{recursive:true});
const server=createServer(async(req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;const f=path.join(root,p==='/'?'index.html':p);const body=await readFile(f);res.setHeader('content-type',f.endsWith('.css')?'text/css':f.endsWith('.js')?'text/javascript':f.endsWith('.png')?'image/png':'text/html');res.end(body);}catch{res.statusCode=404;res.end('Not found');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const fixture=JSON.parse(await readFile(root+'/entered-work.json','utf8'));fixture.origins[0].origin=url;
const original=JSON.parse(fixture.origins[0].localStorage[0].value),originalNote=original.sessions.find(s=>s.id==='s4').notes;
const report={startedAt:new Date().toISOString(),checks:[],audits:{},measurements:{},screenshots:[],downloads:[],consoleErrors:[],errors:[],ownedServer:url};
const ok=(condition,name,detail)=>{report.checks.push({name,pass:!!condition,...(detail===undefined?{}:{detail})});if(!condition)throw new Error(name+' failed: '+JSON.stringify(detail));};
const snap=async(page,name)=>{await page.screenshot({path:out+'/'+name+'.png'});report.screenshots.push('evidence/'+name+'.png');};
const stored=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('mend-saturday-plan-v1')));
const s4=data=>data.sessions.find(s=>s.id==='s4');
const clickEditor=page=>page.getByRole('button',{name:'Edit Chairs, stools & small fixes',exact:true}).click();
const hit=locator=>locator.evaluate(el=>{const r=el.getBoundingClientRect();const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!top&&(top===el||el.contains(top));});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']});
try{
 for(const [name,width,height] of [['desktop',1440,1000],['phone',390,844],['narrow',320,740],['short',390,500]]){
  const context=await browser.newContext({viewport:{width,height},storageState:fixture,acceptDownloads:true});
  const page=await context.newPage();page.on('pageerror',e=>report.consoleErrors.push({viewport:name,error:e.message}));
  await page.goto(url);await page.evaluate(()=>document.fonts.ready);
  ok((await page.locator('.session').count())===6,name+': six original sessions');
  ok(JSON.stringify(await stored(page))===JSON.stringify(original),name+': entered sessions and undo history preserved on load');
  await snap(page,'after-'+name);
  report.audits[name]=await page.evaluate(auditInterface,{root:'body'});
  report.measurements[name]=await page.evaluate(measureWorkspace,{workspace:'.workspace',records:'.session',text:'.session h3'});
  await clickEditor(page);
  await snap(page,'after-'+name+'-editor');
  report.audits[name+'-editor']=await page.evaluate(auditInterface,{root:'#editor'});
  ok(await page.locator('#availability').innerText().then(t=>t.includes('Lamps & little electronics')),name+': existing overlap context preserved');
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  if(name!=='desktop'){
   await page.getByRole('button',{name:'Notes for Chairs, stools & small fixes',exact:true}).click();
   ok(await page.locator('#notes-s4').isVisible(),name+': one-tap handover note');
   ok((await page.locator('#notes-s4').innerText())===originalNote,name+': exact entered note readable inline');
   await page.locator('[data-id="s4"]').evaluate(el=>el.scrollIntoView({block:'center'}));
   await snap(page,'after-'+name+'-notes');
   report.audits[name+'-notes']=await page.evaluate(auditInterface,{root:'body'});
   report.measurements[name+'-notes']=await page.evaluate(measureWorkspace,{workspace:'[data-id="s4"]',text:'#notes-s4'});
  }
  if(name==='phone'){
   await page.locator('[data-notes="s4"]').press('Enter');
   ok(!(await page.locator('#notes-s4').isVisible()),'Keyboard Enter collapses the note');
   await page.locator('[data-notes="s4"]').press('Space');
   ok(await page.locator('#notes-s4').isVisible(),'Keyboard Space expands the note');
   await page.setViewportSize({width:1440,height:1000});
   ok(await page.locator('#notes-s4').isVisible(),'Open note stays readable after desktop resize');
   await page.setViewportSize({width:390,height:844});
   ok(await page.locator('#notes-s4').isVisible(),'Open note survives return to phone width');
   await page.getByLabel('Filter by volunteer').selectOption('p4');
   ok((await page.locator('.session').count())===3,'Elliot filter shows three sessions');
   await snap(page,'after-phone-filtered');
   await page.reload();
   ok((await page.getByLabel('Filter by volunteer').inputValue())==='p4','Volunteer filter survives reload');
   ok(await page.locator('#notes-s4').isVisible(),'Expanded handover note survives reload');
   ok(JSON.stringify(await stored(page))===JSON.stringify(original),'View actions preserve all entered work and history');
   await snap(page,'after-phone-restored');
   await page.getByRole('button',{name:/Overlaps/}).click();
   await page.reload();
   ok((await page.locator('#conflict-filter').getAttribute('aria-pressed'))==='true','Overlap filter survives reload');
   ok((await page.locator('.session').count())===2,'Combined filter keeps both conflicting Elliot sessions');
   await clickEditor(page);
   ok((await page.locator('#use-slot').innerText()).includes('12:15–13:30'),'Existing suggestion finds the nearest non-overlapping slot');
   await page.locator('#use-slot').click();
   ok((await page.locator('#start').inputValue())==='12:15'&&(await page.locator('#end').inputValue())==='13:30','Apply suggested slot changes both times');
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   ok(await page.locator('#empty').isVisible(),'Resolved overlap leaves a useful empty filtered view');
   await page.getByRole('button',{name:'Show all sessions',exact:true}).click();
   await page.reload();
   ok(s4(await stored(page)).start==='12:15'&&s4(await stored(page)).notes===originalNote,'Moved session saved and original notes retained after reload');
   await snap(page,'after-phone-rearranged');
   await page.getByRole('button',{name:'↶ Undo',exact:true}).click();
   ok(JSON.stringify(await stored(page))===JSON.stringify(original),'Undo restores the original schedule and prior history');
   await clickEditor(page);await page.locator('#session-details summary').click();
   const updated=originalNote+'\nClamps checked by Tom at 12:10.';
   await page.locator('#notes').fill(updated);
   await page.locator('[name="volunteer"][value="p2"]').check();
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   ok((await page.locator('#notes-s4').innerText())===updated,'Saved note updates the open inline note immediately');
   await page.reload();
   ok(s4(await stored(page)).notes===updated&&s4(await stored(page)).volunteers.includes('p2'),'Changed note and assignment survive reload');
   await page.getByRole('button',{name:'↶ Undo',exact:true}).click();
   ok(JSON.stringify(await stored(page))===JSON.stringify(original),'Undo restores entered notes and assignment after a repeated edit');
   await clickEditor(page);await page.locator('#session-details summary').click();await page.locator('#notes').fill('Uncommitted note');
   await page.keyboard.press('Escape');
   ok((await page.locator('#notes-s4').innerText())===originalNote,'Escape discards the temporary edit and keeps the handover note');
   ok(await page.locator('[data-edit="s4"]').evaluate(el=>document.activeElement===el),'Escape restores focus to the session Edit action');
   await page.getByLabel('Filter by volunteer').selectOption('p2');
   await page.getByRole('button',{name:/Overlaps/}).click();
   ok(await page.locator('#empty').isVisible(),'No overlapping Tom sessions shows the existing empty state');
   await page.getByRole('button',{name:'Show all sessions',exact:true}).click();
   ok((await page.locator('.session').count())===6,'Clear filter restores all six sessions');
   for(const [control,file] of [['#export-csv','mend-saturday-rota.csv'],['#export-html','mend-saturday-rota.html']]){
    await page.locator('.export summary').click();
    const pending=page.waitForEvent('download');await page.locator(control).click();const download=await pending;
    await download.saveAs(out+'/downloads/'+file);
    const text=await readFile(out+'/downloads/'+file,'utf8');
    ok(text.includes(originalNote),'Actual '+file+' includes the preserved entered handover');
    ok(original.sessions.every(s=>text.includes(s.title.replaceAll('&','&amp;'))||text.includes(s.title)),'Actual '+file+' includes all six sessions');
    report.downloads.push({path:'evidence/downloads/'+file,suggestedFilename:download.suggestedFilename(),bytes:Buffer.byteLength(text)});
   }
   await page.evaluate(()=>{window.__printed=0;addEventListener('beforeprint',()=>window.__printed++);});
   await page.locator('.export summary').click();await page.locator('#print').click();
   ok(await page.evaluate(()=>window.__printed>0),'Existing Print schedule action triggers the browser print event');
   const exportPage=await context.newPage();await exportPage.goto('file://'+out+'/downloads/mend-saturday-rota.html');
   ok((await exportPage.locator('article').count())===6,'Downloaded shareable HTML opens locally with six sessions');
   ok((await exportPage.locator('body').innerText()).includes(originalNote),'Downloaded shareable HTML displays the handover note');
   await snap(exportPage,'after-shareable-export-phone');await exportPage.close();
   await context.storageState({path:out+'/saved-browser-state.json'});
  }
  if(name==='narrow'){
   await clickEditor(page);await page.locator('#session-details summary').click();
   await page.locator('#title').fill('Chairs, stools & small fixes — community collection and careful repairs');
   await page.locator('#notes').fill(originalNote+'\nPlease keep all finished repairs beside Workbench 2 until their owners collect them. 備註保留：請確認椅腳已黏合完成。');
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   await page.locator('[data-id="s4"]').evaluate(el=>el.scrollIntoView({block:'center'}));
   ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Long session title and bilingual note fit the narrow viewport');
   await snap(page,'after-narrow-long-content');
   await page.getByRole('button',{name:'↶ Undo',exact:true}).click();
   await clickEditor(page);await page.locator('#session-details summary').click();await page.locator('#notes').fill('');
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   ok((await page.locator('[data-notes="s4"]').count())===0,'Empty handover does not add a redundant Notes control');
   await page.getByRole('button',{name:'↶ Undo',exact:true}).click();
   ok((await page.locator('#notes-s4').innerText())===originalNote,'Undo restores the note and its disclosure');
  }
  if(name==='short'){
   await page.evaluate(()=>{window.__rejectPlanWrite=true;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='mend-saturday-plan-v1'&&window.__rejectPlanWrite)throw new DOMException('Test storage is full','QuotaExceededError');return set.call(this,key,value);};});
   await clickEditor(page);await page.locator('#session-details summary').click();
   await page.locator('#notes').fill(originalNote+'\nAll clamps returned.');
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   ok(await page.locator('#editor').isVisible(),'Failed storage write keeps the editor open');
   ok((await page.locator('#form-message').innerText()).includes('Could not save'),'Failed storage write shows the actual retry feedback');
   ok((await page.locator('#notes').inputValue()).includes('All clamps returned.'),'Failed write retains the unsaved note');
   ok(JSON.stringify(await stored(page))===JSON.stringify(original),'Failed write preserves the original saved plan');
   ok(await hit(page.getByRole('button',{name:'Save changes',exact:true})),'Retry Save remains pointer reachable with error feedback on a short phone');
   ok(await hit(page.getByRole('button',{name:'Cancel',exact:true})),'Cancel remains pointer reachable with error feedback');
   await snap(page,'after-short-save-failure');
   await page.setViewportSize({width:390,height:360});await page.locator('#notes').focus();await page.locator('#notes').scrollIntoViewIfNeeded();
   ok(await hit(page.getByRole('button',{name:'Save changes',exact:true})),'Save stays reachable at a reduced 360px viewport while the note is focused');
   await snap(page,'after-reduced-height-editor');
   await page.evaluate(()=>{window.__rejectPlanWrite=false;});
   await page.getByRole('button',{name:'Save changes',exact:true}).click();
   await page.reload();
   ok(s4(await stored(page)).notes.endsWith('All clamps returned.'),'Visible Save retries successfully and persists across reload');
   await page.getByRole('button',{name:'↶ Undo',exact:true}).click();
   ok(JSON.stringify(await stored(page))===JSON.stringify(original),'Undo after retry returns the original entered work');
  }
  await context.close();
 }
 report.status='passed';
}catch(error){report.status='failed';report.errors.push(error.stack);process.exitCode=1;}
finally{await browser.close();await new Promise(r=>server.close(r));report.completedAt=new Date().toISOString();report.ownedServerClosed=true;await writeFile(out+'/verification.json',JSON.stringify(report,null,2));for(const file of await readdir(out)){if(file.startsWith('after-')&&file.endsWith('.png'))await cp(out+'/'+file,copies+'/'+file);}}
console.log(JSON.stringify({status:report.status,checks:report.checks,errors:report.errors,consoleErrors:report.consoleErrors,downloads:report.downloads,auditFindings:Object.fromEntries(Object.entries(report.audits).map(([k,v])=>[k,v.findings])),measurements:report.measurements,ownedServerClosed:report.ownedServerClosed},null,2));