import { chromium } from '/home/nvidia/ping/productive-ui/node_modules/playwright/index.mjs';
import { auditInterface } from './.agents/skills/productive-ui/scripts/audit-interface.mjs';
import { measureWorkspace } from './.agents/skills/productive-ui/scripts/measure-workspace.mjs';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const root='/tmp/productive-ui-v08-novice/repair-cafe-evolved';
const base=process.env.MEND_URL || 'http://127.0.0.1:'+JSON.parse(await fs.readFile(root+'/server.json','utf8')).port;
const key='mend-saturday-plan-v1';
const browser=await chromium.launch({channel:'chrome',headless:true});
const report={actions:[],metrics:{},errors:[]};
const expectedNote='Elliot will bring two clamps. Keep the oak stool for the 13:15 collection.';
async function newContext(viewport={width:1365,height:900}){
 const context=await browser.newContext({viewport,storageState:root+'/evidence/entered-work.json',acceptDownloads:true});
 const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));
 return {context,page};
}
async function shot(page,name){
 await page.screenshot({path:root+'/evidence/'+name+'.png'});
 await fs.copyFile(root+'/evidence/'+name+'.png','/home/nvidia/ping/productive-ui/.artifacts/v08/novice/evolved/'+name+'.png');
}
async function data(page){return page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)}
async function measurement(page,editor=false){
 return {measure:await page.evaluate(measureWorkspace,{workspace:editor?'#editor':'.workspace',records:editor?'.vol-option':'.session',text:editor?'#editor-heading':'.session h3'}),audit:await page.evaluate(auditInterface,editor?{root:'#editor'}:{}),
 ...(editor?{volunteerBounds:await page.locator('#volunteer-options').boundingBox(),scrollHeight:await page.locator('.form-body').evaluate(e=>({client:e.clientHeight,scroll:e.scrollHeight,top:e.scrollTop}))}:{})};
}
const before=await newContext();
await before.page.goto(base+'/evidence/before-source/index.html');
await before.page.locator('[data-edit="s4"]').click();
await before.page.locator('#start').fill('12:15');
await before.page.locator('#end').fill('13:30');
await before.page.getByRole('button',{name:'Save changes',exact:true}).click();
const manualResult=(await data(before.page)).sessions.find(s=>s.id==='s4');
assert.equal(manualResult.start,'12:15');assert.equal(manualResult.notes,expectedNote);
report.actions.push({name:'Baseline manual conflict correction',controls:['Edit session','Starts: 12:15','Ends: 13:30','Save changes'],count:4,outcome:manualResult});
await before.context.close();

const {context,page}=await newContext();
await context.tracing.start({screenshots:true,snapshots:true,sources:true});
await page.goto(base);
const entered=await data(page);
assert.equal(entered.sessions.find(s=>s.id==='s4').notes,expectedNote);
await shot(page,'after-desktop');report.metrics.desktop=await measurement(page);
await page.locator('[data-edit="s4"]').click();
await shot(page,'after-editor-desktop');report.metrics.desktopEditor=await measurement(page,true);
assert.equal(await page.locator('#use-slot').getAttribute('data-start'),'12:15');
assert.equal(await page.locator('#use-slot').getAttribute('data-end'),'13:30');
assert.match(await page.locator('#availability').innerText(),/Lamps & little electronics/);
await page.locator('#cancel-edit').click();
await page.setViewportSize({width:390,height:664});
await shot(page,'after-phone');report.metrics.phone=await measurement(page);
await page.locator('[data-edit="s4"]').click();
await shot(page,'after-editor-phone');report.metrics.phoneEditor=await measurement(page,true);
await page.locator('#use-slot').click();
assert.equal(await page.locator('#start').inputValue(),'12:15');
assert.equal(await page.locator('#end').inputValue(),'13:30');
assert.equal(await page.locator('#notes').inputValue(),expectedNote);
assert.deepEqual(await page.locator('[name=volunteer]:checked').evaluateAll(els=>els.map(e=>e.value)),['p4']);
assert.deepEqual(await data(page),entered);
assert.match(await page.locator('#availability').innerText(),/Everyone selected is available/);
await shot(page,'suggestion-applied-phone');
await page.getByRole('button',{name:'Save changes',exact:true}).click();
const saved=await data(page);
assert.equal(saved.sessions.find(s=>s.id==='s4').start,'12:15');
assert.equal(saved.sessions.find(s=>s.id==='s4').end,'13:30');
assert.equal(saved.sessions.find(s=>s.id==='s4').notes,expectedNote);
assert.equal(await page.locator('#conflict-count').textContent(),'1');
await page.reload();
assert.deepEqual((await data(page)).sessions,saved.sessions);
report.actions.push({name:'Suggested conflict correction on phone',controls:['Edit session','Move to 12:15–13:30','Save changes'],count:3,outcome:saved.sessions.find(s=>s.id==='s4'),persistedAfterReload:true});
await page.locator('#undo').click();
assert.deepEqual((await data(page)).sessions,entered.sessions);
await page.reload();
assert.deepEqual((await data(page)).sessions,entered.sessions);
report.actions.push({name:'Undo and immediate reload',outcome:'Original times, assignments and entered note restored'});

await page.locator('[data-edit="s4"]').click();
await page.locator('#use-slot').click();
await page.locator('#cancel-edit').click();
assert.deepEqual((await data(page)).sessions,entered.sessions);
await page.locator('[data-edit="s4"]').click();
assert.equal(await page.locator('#start').inputValue(),'12:30');
await page.locator('[name=volunteer][value=p4]').uncheck();
assert.match(await page.locator('#availability').innerText(),/Choose a volunteer/);
await page.locator('[name=volunteer][value=p2]').check();
assert.equal(await page.locator('#use-slot').count(),0);
assert.match(await page.locator('#availability').innerText(),/Everyone selected is available/);
await page.locator('#cancel-edit').click();
report.actions.push({name:'Cancel and reassignment preview',outcome:'Suggestion cancellation leaves saved work unchanged; available replacement removes conflict in draft'});

await page.locator('[data-edit="s2"]').click();
assert.equal(await page.locator('#use-slot').getAttribute('data-start'),'10:45');
assert.equal(await page.locator('#use-slot').getAttribute('data-end'),'12:15');
await page.locator('#use-slot').focus();await page.keyboard.press('Enter');
assert.equal(await page.locator('#start').inputValue(),'10:45');
await page.keyboard.press('Escape');
assert.equal(await page.evaluate(()=>document.activeElement.dataset.edit),'s2');
report.actions.push({name:'Two-volunteer suggestion and keyboard return',outcome:'Nearest 90-minute slot 10:45–12:15; keyboard applies it; Escape returns to the edited session'});

await page.setViewportSize({width:390,height:568});
await page.locator('[data-edit="s4"]').click();
await shot(page,'short-phone-conflict');
report.metrics.shortPhoneConflict=await measurement(page,true);
assert.equal(report.metrics.shortPhoneConflict.measure.records.fullyVisible,4);
await page.locator('#session-details summary').click();
await page.locator('#notes').fill(expectedNote+' Bring felt pads.');
await page.locator('#use-slot').click();
await page.evaluate(()=>{window.actualSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Storage is full','QuotaExceededError')}});
await page.getByRole('button',{name:'Save changes',exact:true}).click();
assert.match(await page.locator('#form-message').innerText(),/Could not save/);
assert.equal(await page.locator('#notes').inputValue(),expectedNote+' Bring felt pads.');
assert.equal(await page.locator('#editor').evaluate(e=>e.open),true);
await shot(page,'short-phone-save-failure');
report.metrics.shortPhoneFailure=await measurement(page,true);
report.metrics.shortPhoneFailure.saveHit=await page.getByRole('button',{name:'Save changes',exact:true}).evaluate(el=>{
 const r=el.getBoundingClientRect();return {box:{x:r.x,y:r.y,width:r.width,height:r.height},reachable:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
});
assert.equal(report.metrics.shortPhoneFailure.saveHit.reachable,true);
await page.evaluate(()=>{Storage.prototype.setItem=window.actualSetItem});
await page.getByRole('button',{name:'Save changes',exact:true}).click();
await page.reload();
assert.equal((await data(page)).sessions.find(s=>s.id==='s4').notes,expectedNote+' Bring felt pads.');
report.actions.push({name:'Actual failed write and retry on 390 × 568 phone',outcome:'Retained full draft; visible error; Save remained clickable; retry persisted changes'});
await page.locator('#undo').click();
assert.deepEqual((await data(page)).sessions,entered.sessions);
await page.setViewportSize({width:1365,height:900});
await page.locator('[data-edit="s4"]').click();
await page.locator('#use-slot').click();
await page.getByRole('button',{name:'Save changes',exact:true}).click();
await page.locator('[data-edit="s2"]').click();
await page.locator('#use-slot').click();
await page.getByRole('button',{name:'Save changes',exact:true}).click();
assert.equal(await page.locator('#conflict-count').textContent(),'0');
const final=await data(page);
for(const original of entered.sessions){
 const actual=final.sessions.find(s=>s.id===original.id);
 for(const field of ['title','station','notes','category'])assert.equal(actual[field],original[field]);
 assert.deepEqual(new Set(actual.volunteers),new Set(original.volunteers));
}
await page.locator('#filter').selectOption('p4');
assert.equal(await page.locator('.session').count(),3);
await page.locator('#conflict-filter').click();
assert.equal(await page.locator('#empty').isVisible(),true);
await page.locator('#clear-filter').click();
assert.equal(await page.locator('.session').count(),6);
await page.reload();
await shot(page,'completed-desktop');
await page.setViewportSize({width:390,height:664});await shot(page,'completed-phone');
await context.storageState({path:root+'/evidence/completed-work.json'});
await fs.writeFile(root+'/evidence/completed-plan.json',JSON.stringify(final,null,2));
report.actions.push({name:'Complete rota and neighboring filters',outcome:'Both overlaps resolved, all six sessions retained, every title/station/note/volunteer preserved; volunteer filter and empty overlap view work'});

for(const [id,name] of [['export-html','mend-saturday-rota.html'],['export-csv','mend-saturday-rota.csv']]){
 await page.locator('.export summary').click();
 const event=page.waitForEvent('download');await page.locator('#'+id).click();const download=await event;
 await download.saveAs(root+'/evidence/'+name);
 const contents=await fs.readFile(root+'/evidence/'+name,'utf8');
 assert.ok(contents.includes(expectedNote));assert.ok(contents.includes('12:15'));
 report.actions.push({name:'Export '+name,outcome:'Downloaded actual file; entered note and corrected time present'});
}
const exported=await context.newPage();
await exported.goto('file://'+root+'/evidence/mend-saturday-rota.html');
assert.equal(await exported.locator('article').count(),6);
assert.equal(await exported.locator('.warning').count(),0);
await shot(exported,'shareable-schedule-phone');
await exported.close();
await page.evaluate(()=>{window.print=()=>{window.printRequested=true}});
await page.locator('.export summary').click();await page.locator('#print').click();
assert.equal(await page.evaluate(()=>window.printRequested),true);
report.actions.push({name:'Print control',outcome:'Print invoked; export menu closed'});
await context.tracing.stop({path:root+'/evidence/replay-trace.zip'});
await context.close();

const local=await browser.newContext({viewport:{width:390,height:664}});
const localPage=await local.newPage();localPage.on('pageerror',e=>report.errors.push(e.message));
await localPage.goto('file://'+root+'/index.html');
assert.equal(await localPage.locator('.session').count(),6);
await localPage.locator('[data-edit="s2"]').click();
assert.equal(await localPage.locator('#use-slot').getAttribute('data-start'),'10:45');
await localPage.locator('#use-slot').click();
await localPage.getByRole('button',{name:'Save changes',exact:true}).click();
await localPage.reload();
assert.match(await localPage.locator('[data-id="s2"] .time').innerText(),/10:45/);
report.actions.push({name:'Exact local file entry',outcome:'Local CSS and JS loaded; suggestion, save and reload worked through file://'});
await local.close();
await browser.close();
await fs.writeFile(root+'/evidence/replay-results.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
