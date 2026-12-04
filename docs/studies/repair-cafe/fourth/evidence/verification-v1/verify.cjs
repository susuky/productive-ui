const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');const {chromium}=require('playwright');
const root=__dirname,run=process.argv[2]||'final',dir=path.join(root,'evidence','verification-'+run);
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(path.join(dir,'downloads'),{recursive:true});
const expected=JSON.parse(JSON.parse(fs.readFileSync(path.join(root,'entered-work.json'),'utf8')).origins[0].localStorage[0].value);
const KEY='mend-saturday-plan-v1';
const result={run,startedAt:new Date().toISOString(),checks:[],audits:[],metrics:{},pageErrors:[],screenshots:[]};
let browser,server,page,context;
const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
const shot=async name=>{const f=path.join(dir,name+'.png');await page.screenshot({path:f});result.screenshots.push(path.relative(root,f));};
const check=async(name,fn)=>{const t=Date.now();try{await fn();result.checks.push({name,passed:true,seconds:(Date.now()-t)/1000});console.log('PASS',name);}catch(e){result.checks.push({name,passed:false,error:e.message,seconds:(Date.now()-t)/1000});throw e;}};
async function audit(name,rootSelector='body'){const {auditInterface}=await import(pathToFileURL(path.join(root,'.agents/skills/productive-ui/scripts/audit-interface.mjs')).href);const a=await page.evaluate(auditInterface,{root:rootSelector,minTextPx:12,targetPx:24});result.audits.push({name,...a});}
async function measure(name){const {measureWorkspace}=await import(pathToFileURL(path.join(root,'.agents/skills/productive-ui/scripts/measure-workspace.mjs')).href);result.metrics[name]=await page.evaluate(measureWorkspace,{workspace:'.workspace',records:'.session',text:'.session h3'});}
const noOverflow=async()=>assert.equal(await page.evaluate(()=>Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth)),0);
async function buttonReachable(selector){const r=await page.locator(selector).evaluate(el=>{const b=el.getBoundingClientRect();const hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {visible:b.x>=0&&b.y>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,hit:!!hit&&(hit===el||el.contains(hit)),width:b.width,height:b.height};});assert(r.visible&&r.hit,JSON.stringify(r));assert(r.height>=44);return r;}
(async()=>{
try{
 server=http.createServer((req,res)=>{let f=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){res.writeHead(404);return res.end('Not found');}res.setHeader('Content-Type',f.endsWith('.css')?'text/css':f.endsWith('.js')?'text/javascript':f.endsWith('.json')?'application/json':'text/html');fs.createReadStream(f).pipe(res);});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 context=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});page=await context.newPage();page.on('pageerror',e=>result.pageErrors.push(e.message));
 await page.goto(url+'/');
 await check('Fresh origin preserves every entered session and existing Undo history',async()=>{assert.deepEqual(await state(),expected);assert.equal(await page.locator('.session').count(),6);});
 await check('Desktop default renders without overflow',async()=>{await noOverflow();await shot('desktop');await audit('desktop');await measure('desktop');});
 await check('390px default preserves useful session facts',async()=>{await page.setViewportSize({width:390,height:844});await page.evaluate(()=>scrollTo(0,0));await noOverflow();assert(await page.locator('[data-id=s1]').innerText().then(x=>x.includes('09:30')&&x.includes('10:45')&&x.includes('Priya Shah')&&x.includes('Workbench 1')));await shot('mobile-390');await audit('mobile-390');await measure('mobile-390');result.metrics.firstRecord390=await page.locator('.session').first().boundingBox();});
 await check('320px default renders without overflow',async()=>{await page.setViewportSize({width:320,height:568});await noOverflow();await shot('mobile-320');await audit('mobile-320');await measure('mobile-320');});
 await check('Read multiple notes while retaining the volunteer filter',async()=>{
  await page.setViewportSize({width:390,height:844});await page.selectOption('#filter','p4');
  assert.equal(await page.locator('.session').count(),3);await page.locator('[data-notes=s4]').click();await page.locator('[data-notes=s5]').click();
  assert.equal(await page.locator('[data-notes=s4]').getAttribute('aria-expanded'),'true');assert.equal(await page.locator('[data-notes=s5]').getAttribute('aria-expanded'),'true');
  assert.equal(await page.locator('#notes-s4 p').innerText(),expected.sessions[3].notes);await page.locator('#notes-s4').scrollIntoViewIfNeeded();await shot('notes-open-390');
 });
 const addition=expected.sessions[3].notes+'\nWorkbench wiped down — ready for collection.';
 await check('Focused note editor saves a handover and retains all schedule fields',async()=>{
  await page.locator('[data-note-edit=s4]').click();assert.equal(await page.locator('#note-text').inputValue(),expected.sessions[3].notes);
  await shot('note-editor-390');await audit('note-editor-390','#note-editor');await page.locator('#note-text').fill(addition);await page.getByRole('button',{name:'Save note',exact:true}).click();
  assert.equal(await page.locator('#note-editor').evaluate(x=>x.open),false);const saved=await state();assert.deepEqual(saved.sessions[3],{...expected.sessions[3],notes:addition});assert.equal(saved.history.length,expected.history.length+1);
  await page.reload();assert.equal((await state()).sessions[3].notes,addition);assert.equal(await page.locator('#filter').inputValue(),'p4');assert.equal(await page.locator('[data-notes=s4]').getAttribute('aria-expanded'),'true');assert.equal(await page.locator('[data-notes=s5]').getAttribute('aria-expanded'),'true');assert.equal(await page.locator('#notes-s4 p').innerText(),addition);await shot('note-saved-390');
 });
 await check('Undo reverses the handover edit and survives reload',async()=>{await page.locator('#undo').click();assert.deepEqual(await state(),expected);await page.reload();assert.deepEqual(await state(),expected);});
 await check('The prior entered Undo history also remains usable',async()=>{await page.locator('#undo').click();assert.deepEqual((await state()).sessions,expected.history.at(-1));await page.reload();assert.deepEqual((await state()).sessions,expected.history.at(-1));assert.equal(await page.locator('#undo').isDisabled(),true);await shot('prior-history-undo');});
 await context.close();context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});page=await context.newPage();page.on('pageerror',e=>result.pageErrors.push(e.message));await page.goto(url+'/?volunteer=p4');
 await check('Suggested overlap resolution updates the time and persists',async()=>{
  await page.locator('[data-edit=s4]').click();assert.equal(await page.locator('#use-slot').getAttribute('data-start'),'12:15');assert.equal(await page.locator('#use-slot').getAttribute('data-end'),'13:30');await shot('overlap-editor-390');await audit('overlap-editor-390','#editor');
  await page.locator('#use-slot').click();assert.equal(await page.locator('#start').inputValue(),'12:15');await page.getByRole('button',{name:'Save changes',exact:true}).click();assert.equal(await page.locator('#conflict-count').innerText(),'1');await page.reload();assert.equal((await state()).sessions[3].start,'12:15');assert.equal((await state()).sessions[3].notes,expected.sessions[3].notes);await page.locator('#undo').click();assert.deepEqual(await state(),expected);
 });
 await check('Volunteer changes preserve the filtered view and Undo restores the row',async()=>{
  await page.locator('[data-edit=s4]').click();await page.locator('[name=volunteer][value=p4]').uncheck();await page.locator('[name=volunteer][value=p2]').check();await page.getByRole('button',{name:'Save changes',exact:true}).click();assert.equal(await page.locator('[data-id=s4]').count(),0);assert.equal(await page.locator('#filter').inputValue(),'p4');assert.deepEqual((await state()).sessions[3].volunteers,['p2']);assert.equal(await page.evaluate(()=>document.activeElement.id),'filter');
  await page.reload();assert.deepEqual((await state()).sessions[3].volunteers,['p2']);await page.locator('#undo').click();assert.deepEqual(await state(),expected);assert.equal(await page.locator('[data-id=s4]').count(),1);
 });
 await check('Empty overlap filter keeps the person and has a working reset',async()=>{await page.selectOption('#filter','p2');await page.locator('#conflict-filter').click();assert.equal(await page.locator('.session').count(),0);assert(await page.locator('#empty').isVisible());await shot('filtered-empty');await page.locator('#clear-filter').click();assert.equal(await page.locator('.session').count(),6);assert.equal(await page.locator('#filter').inputValue(),'all');});
 await check('The full editor still edits title, workbench, notes and rejects reversed time',async()=>{
  await page.locator('[data-edit=s4]').click();await page.locator('#end').fill('11:00');await page.getByRole('button',{name:'Save changes',exact:true}).click();assert.match(await page.locator('#form-message').innerText(),/end time after/);assert.equal((await state()).sessions[3].end,'13:45');await page.locator('#end').fill('13:45');await page.locator('#session-details summary').click();
  await page.locator('#title').fill('Chairs, stools & small fixes — collection desk');await page.locator('#station').fill('Workbench 2, north end');await page.locator('#notes').fill('Elliot said "two clamps".\nKeep the oak stool for the 13:15 collection.');await page.getByRole('button',{name:'Save changes',exact:true}).click();await page.reload();const s=(await state()).sessions[3];assert.equal(s.station,'Workbench 2, north end');assert.equal(s.title,'Chairs, stools & small fixes — collection desk');assert.match(s.notes,/"two clamps"/);
 });
 await check('CSV export downloads the complete current rota and escaped notes',async()=>{
  await page.locator('.export summary').click();const downloadPromise=page.waitForEvent('download');await page.locator('#export-csv').click();const d=await downloadPromise;assert.equal(d.suggestedFilename(),'mend-saturday-rota.csv');const f=path.join(dir,'downloads',d.suggestedFilename());await d.saveAs(f);const text=fs.readFileSync(f,'utf8');const s=await state();for(const row of s.sessions)assert(text.includes('"'+row.title.replaceAll('"','""')+'"'));assert(text.includes('"'+s.sessions[3].notes.replaceAll('"','""')+'"'));assert(text.includes('"Workbench 2, north end"'));assert.equal(await page.locator('.export').evaluate(x=>x.open),false);
 });
 await check('HTML export opens as a real 320px schedule with all six sessions',async()=>{
  await page.locator('.export summary').click();const downloadPromise=page.waitForEvent('download');await page.locator('#export-html').click();const d=await downloadPromise;const f=path.join(dir,'downloads',d.suggestedFilename());await d.saveAs(f);const expectedRows=(await state()).sessions;const exported=await context.newPage();await exported.setViewportSize({width:320,height:568});await exported.goto(pathToFileURL(f).href);assert.equal(await exported.locator('article').count(),6);assert((await exported.innerText('body')).includes(expectedRows[3].notes));assert.equal(await exported.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await exported.screenshot({path:path.join(dir,'export-html-320.png')});result.screenshots.push(path.relative(root,path.join(dir,'export-html-320.png')));await exported.close();
 });
 await check('Print action calls the browser print path and print layout keeps notes',async()=>{await page.evaluate(()=>window.print=()=>window.__printed=true);await page.locator('.export summary').click();await page.locator('#print').click();assert.equal(await page.evaluate(()=>window.__printed),true);await page.setViewportSize({width:1440,height:1000});await page.emulateMedia({media:'print'});await shot('print');assert(await page.locator('#notes-s4').isVisible());await page.emulateMedia({media:'screen'});await page.locator('#undo').click();assert.deepEqual(await state(),expected);});
 await check('Closing a focused note retains its draft; Cancel explicitly discards it',async()=>{
  await page.setViewportSize({width:390,height:844});await page.selectOption('#filter','p4');await page.locator('[data-notes=s4]').click();await page.locator('[data-note-edit=s4]').click();await page.locator('#note-text').fill('Unfinished handover draft');await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('data-note-edit')),'s4');await page.locator('[data-note-edit=s4]').click();assert.equal(await page.locator('#note-text').inputValue(),'Unfinished handover draft');await page.locator('#cancel-note').click();await page.locator('[data-note-edit=s4]').click();assert.equal(await page.locator('#note-text').inputValue(),expected.sessions[3].notes);await page.locator('#cancel-note').click();
 });
 await check('Actual failed storage write retains the note and usable retry controls on 320px',async()=>{
  await page.setViewportSize({width:320,height:568});await page.locator('[data-note-edit=s4]').click();await page.locator('#note-text').fill(addition);
  await page.evaluate(()=>{window.__realSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Simulated full storage','QuotaExceededError')};});
  await page.getByRole('button',{name:'Save note',exact:true}).click();assert.equal(await page.locator('#note-editor').evaluate(x=>x.open),true);assert.equal(await page.locator('#note-text').inputValue(),addition);assert.match(await page.locator('#note-message').innerText(),/Could not save/);assert.match(await page.locator('#save-status').innerText(),/Could not save/);assert.deepEqual(await state(),expected);await buttonReachable('#note-form button[type=submit]');await buttonReachable('#cancel-note');await buttonReachable('#close-note');await noOverflow();await shot('save-failure-320');await audit('save-failure-320','#note-editor');
  await page.setViewportSize({width:320,height:340});await buttonReachable('#note-form button[type=submit]');await buttonReachable('#cancel-note');await buttonReachable('#close-note');await shot('note-short-320');
  await page.evaluate(()=>Storage.prototype.setItem=window.__realSetItem);await page.getByRole('button',{name:'Save note',exact:true}).click();await page.reload();assert.equal((await state()).sessions[3].notes,addition);await page.locator('#undo').click();assert.deepEqual(await state(),expected);
 });
 await check('Existing scheduling form fits 320px and keeps Save reachable',async()=>{await page.setViewportSize({width:320,height:568});await page.locator('[data-edit=s4]').click();await buttonReachable('#session-form button[type=submit]');await buttonReachable('#close-editor');await shot('schedule-editor-320');await audit('schedule-editor-320','#editor');await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('data-edit')),'s4');});
 await check('Existing saved work takes precedence over the delivered entered fixture',async()=>{
  const custom=structuredClone(expected);custom.sessions[3].notes='A later saved handover on this device.';const c=await browser.newContext();await c.addInitScript(({k,value})=>{if(!localStorage.getItem(k))localStorage.setItem(k,value)},{k:KEY,value:JSON.stringify(custom)});const p=await c.newPage();await p.goto(url+'/');assert.deepEqual(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY),custom);await c.close();
 });
 await check('No browser script errors during all operational flows',async()=>assert.deepEqual(result.pageErrors,[]));
 const findings=result.audits.flatMap(a=>a.findings.map(f=>({state:a.name,...f})));result.auditFindings=findings;
 await check('Rendered interface audit has no actionable findings',async()=>assert.deepEqual(findings,[]));
 result.success=true;
}catch(e){result.success=false;result.error=e.stack;console.error(e.stack);if(page&&!page.isClosed())await shot('failure-state').catch(()=>{});process.exitCode=1;}
finally{
 result.completedAt=new Date().toISOString();result.seconds=(Date.parse(result.completedAt)-Date.parse(result.startedAt))/1000;
 fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(result,null,2));
 if(browser)await browser.close();if(server)await new Promise(r=>server.close(r));
 console.log(JSON.stringify({run,success:result.success,checks:result.checks.length,failed:result.checks.filter(x=>!x.passed).map(x=>x.name),auditFindings:result.auditFindings||[],seconds:result.seconds,result:path.relative(root,path.join(dir,'verification.json'))}));
}
})();