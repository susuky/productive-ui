// Run all five flows, or pass one name, e.g. node scripts/verify-work-continuity.mjs recall
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import { measureWorkspace } from '../skills/productive-ui/scripts/measure-workspace.mjs';

const flows = { scope, recall, fieldwork: loomlet, 'release-queue': queue, demo: stillwork };
const appName = process.argv[2];
if (appName && !Object.hasOwn(flows, appName)) throw new Error('Choose ' + Object.keys(flows).join(', '));
const docs = resolve('docs');
const output = resolve(process.env.CONTINUITY_OUTPUT_DIR || '.artifacts/work-continuity');
await mkdir(output, {recursive:true});

// An isolated local origin lets these apps save, reload and register their offline workers.
const types = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css',
  '.json':'application/json', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.csv':'text/csv'
};
const server = createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const target = resolve(docs, '.' + path);
    if (!target.startsWith(docs + sep)) return res.writeHead(403).end();
    const data = await readFile(target);
    res.writeHead(200, {'Content-Type':types[extname(target)] || 'application/octet-stream'}).end(data);
  } catch {
    res.writeHead(404).end();
  }
});
const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome'});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const url = (process.env.CONTINUITY_ORIGIN || 'http://127.0.0.1:' + server.address().port).replace(/\/$/, '') + '/';
const errors = [];
const viewports = [[1440,900],[390,640],[320,480]];
let p, width;
async function open(app, [w,height]) {
  const context = await browser.newContext({
    viewport:{width:w,height}, locale:'en-US', hasTouch:w<500, isMobile:w<500
  });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(8000);
  await page.goto(url + app);
  await page.evaluate(() => document.fonts.ready);
  return page;
}
async function fresh(app) {
  await p.context().close();
  p = await open(app, viewports.find(v=>v[0]===width));
}
async function use(target) {
  const el = typeof target==='string' ? p.locator(target) : target;
  if (width<500) await el.tap();
  else await el.press('Enter');
}
async function shot(name) {
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({path:resolve(output, name+'-'+width+'.jpg'), quality:86, animations:'disabled'});
}
async function down(target) {
  const download = p.waitForEvent('download');
  await use(target);
  return readFile(await (await download).path(), 'utf8');
}
const settle = () => p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
const act = name => p.locator('[data-action="'+name+'"]:visible').first();

async function scope() {
  await use(act('sample'));
  await p.reload();
  const snapshot = async()=>{
    await use('#main-menu-trigger');
    return JSON.parse(await down(act('export')));
  };
  const [original]=(await snapshot()).proposals;
  assert.equal(original.clientName,'Morrow Coffee');
  await p.reload();
  await use(act('revise'));
  assert.equal(await p.inputValue('.proposal-meta [data-p-field="clientContact"]'),original.clientContact);
  const mode = p.locator('[data-item-field="mode"]').last();
  await mode.evaluate(el=>el.closest('.deliverable').scrollIntoView({block:'center'}));
  if(width===1440)await mode.press('ArrowDown');
  else {await mode.tap();await mode.selectOption('selected');}
  assert.equal(await mode.inputValue(),'selected');
  await settle();
  assert.equal(await p.textContent('.grand-total'),'USD 4,950.00');
  assert.match(await p.innerText('.line-delta:not(:empty)'),/\+450\.00/);
  assert.match(await p.innerText('.comparison'),/USD 4,500\.00/);
  await shot('scope-change-after');
  await p.reload();
  await settle();
  await p.evaluate(()=>window.scrollTo(0,0));
  await shot('scope-after');
  if(width<500) {
    await use(act('show-comparison'));
    await use('#dialog .jump-line');
    assert.equal(await p.evaluate(()=>document.activeElement.value),'selected');
  }
  const result = await snapshot();
  const [before,revised]=result.proposals;
  assert.equal(result.proposals.length,2);
  assert.deepEqual(before,original);
  assert.notEqual(revised.id,before.id);
  assert.equal(revised.groups[1].items[1].mode,'selected');
  assert.equal(revised.notes,before.notes);
  const backup = JSON.stringify(result);
  await fresh('apps/scope/');
  await p.setInputFiles('#import-file',{name:'quotes.json',mimeType:'application/json',buffer:Buffer.from(backup)});
  await use(act('confirm-import'));
  await p.reload();
  assert.deepEqual(await snapshot(),result);
  for(const [label,total] of [['Revision 1','USD 4,950.00'],['Original','USD 4,500.00']]) {
    await use('#library-button');
    await use(p.locator('.proposal-list-item').filter({hasText:label}));
    await use(act('preview'));
    assert.match(await p.innerText('.paper-top'),new RegExp(label));
    assert((await p.innerText('.paper-grand')).includes(total));
    // The visible Print action prepares the document; the browser PDF command captures its print layout.
    // Headless Chrome versions differ in whether window.print opens a concurrent native print job.
    await p.evaluate(()=>{ window.scopeNativePrint=window.print; window.scopePrintCalls=0; window.print=()=>{window.scopePrintCalls++}; });
    await use(act('print'));
    assert.equal(await p.evaluate(()=>window.scopePrintCalls),1);
    const pdf = await p.pdf({format:'A4',printBackground:true});
    await p.evaluate(()=>{window.print=window.scopeNativePrint});
    assert(pdf.length>3000);
    if(width===1440)await writeFile(resolve(output,label.replace(' ','-')+'.pdf'),pdf);
    await use(act('edit'));
  }
  await use(act('open-version'));
  await p.locator('[data-item-field="unitPrice"]').last().fill('525.05');
  assert.equal(await p.textContent('.grand-total'),'USD 5,025.05');
  assert.deepEqual((await snapshot()).proposals[0],original);
  await p.selectOption('#currency','TWD');
  assert.match(await p.textContent('.comparison'),/Currencies differ/);
  await use('#main-menu-trigger');
  await use(act('duplicate'));
  assert.equal(await p.inputValue('.proposal-meta [data-p-field="clientName"]'),'');
  assert.equal((await snapshot()).proposals[2].revision,undefined);
  console.log('Scope',width,'4,500 → 4,950 (+450), independent print, transfer, re-edit, currency, clean copy');
}


const submit = ()=>use('#panel [type="submit"].primary');
async function fileCSV(first=false,source='docs/apps/recall/french.csv') {
  if(!first)await use(act('settings'));
  await use(act('csv'));
  if(first)await p.fill('#csv-name','Forest walk');
  await p.setInputFiles('#csv-file',source);
  await p.waitForFunction(()=>document.querySelector('#header').checked);
  await submit();
}

async function recall() {
  const backup = async()=>{
    await use(act('backup'));
    const data=JSON.parse(await down(act('export')));
    await use(p.locator('#panel [data-action="close"]').first());
    return data;
  };
  const csv = lines=>({name:'corrected.csv',mimeType:'text/csv',buffer:Buffer.from('question,answer\n'+lines)});
  const corrected = 'le sentier,林間小路\nla clairière,林間空地';
  await fileCSV(true);
  await submit();
  await use(act('reveal'));
  await use(act('known'));
  const start = (await backup()).decks[0];
  assert.equal(start.cards[0].level,1);
  assert.deepEqual(start.queue,[1]);
  await fileCSV();
  await shot('recall-after');
  await submit();
  assert.deepEqual((await backup()).decks[0],start);
  await fileCSV(false,csv(corrected));
  await submit();
  assert.deepEqual((await backup()).decks[0],start);
  await fileCSV(false,csv(corrected));
  if(width===1440)await p.keyboard.press('ArrowRight');
  else await p.locator('.answer-conflict label').last().tap();
  await shot('recall-correct');
  await submit();
  await p.reload();
  const expected = structuredClone(start);expected.cards[0].back='林間小路';
  const verified = await backup();
  assert.deepEqual(verified.decks[0],expected);
  // A completed deck keeps both schedules and an empty queue through a correction.
  await use(act('reveal'));
  await use(act('known'));
  const completed = (await backup()).decks[0];
  assert.deepEqual(completed.queue,[]);
  assert.deepEqual(completed.cards.map(c=>c.level),[1,1]);
  await fileCSV(false,csv('le sentier,林間小路\nla clairière,林中空地'));
  await p.locator('.answer-conflict input').last().check();
  await submit();
  await p.reload();
  completed.cards[1].back='林中空地';
  assert.deepEqual((await backup()).decks[0],completed);
  await use(act('undo'));
  assert.deepEqual((await backup()).decks[0].queue,[1]);
  assert.equal(await p.innerText('.meaning'),'林中空地');

  // Transfer the earlier, partially studied deck to a clean browser.
  await fresh('apps/recall/');
  await use(act('restore'));
  await p.setInputFiles('#backup-file',{name:'studied.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(verified))});
  await use('[data-action="import"]');
  await p.reload();
  assert.deepEqual((await backup()).decks[0],expected);
  await use(act('undo'));
  assert.equal(await p.innerText('.meaning'),'林間小路');
  assert.deepEqual((await backup()).decks[0].queue,[0,1]);
  await use(act('known'));
  await fileCSV(false,csv('le sentier,小徑\nla clairière,林間空地\nle bois,樹林'));
  await p.locator('.answer-conflict input').last().check();
  await shot('recall-study-choice');
  await use('#edit-csv');
  await p.fill('#csv-source','question,answer\nle sentier,步道\nla clairière,林間空地\nle bois,樹林\nle bois,樹林');
  await submit();
  await p.locator('.answer-conflict input').last().check();
  await submit();
  const mixed = (await backup()).decks[0];
  assert.deepEqual(mixed.cards.map(c=>c.back),['步道','林間空地','樹林']);
  assert.deepEqual(mixed.queue,[1,2]);
  await use(act('undo'));
  assert.equal(await p.innerText('.meaning'),'步道');
  console.log('Recall',width,'2 cards, exact schedule and queue, current/CSV choice, transfer, undo, mixed 1 new + 2 identical + 1 conflict');
}

async function loomlet() {
  const download = async()=>{
    await use('#export');
    return JSON.parse(await down('#downloadFile'));
  };
  const row = async (number,remaining)=>{
    assert.equal(await p.textContent('#current'),'Row '+number+' of 90');
    assert.equal(await p.textContent('#count'),String(remaining));
    assert.equal(await p.locator('#strip').getAttribute('aria-valuenow'),String(number));
    assert.equal(await p.inputValue('#rowNumber'),String(number));
    assert.equal((await p.locator('.pick b').allTextContents()).reduce((sum,n)=>sum+Number(n),0),remaining);
  };
  await use('#mode');
  await p.focus('#next');
  for(let i=0;i<53;i++)await p.keyboard.press('Enter');
  await p.reload();
  await row(54,407);
  await p.locator('#strip').scrollIntoViewIfNeeded();
  await settle();
  await shot('loomlet-after');
  const box = await p.locator('#strip svg').boundingBox();
  const x = box.x+box.width*33.5/90,y=box.y+box.height/2;
  if(width<500)await p.touchscreen.tap(x,y);
  else await p.mouse.click(x,y);
  await row(34,627);
  assert.equal((await p.locator('#thread b').allTextContents()).join(''),'EAAAFBFAAAE');
  await settle();
  await shot('loomlet-moved');
  await p.evaluate(()=>navigator.serviceWorker.ready);
  await p.waitForFunction(()=>navigator.serviceWorker.controller);
  await p.context().setOffline(true);
  await p.reload();
  await row(34,627);
  const pattern = await download();
  assert.equal(pattern.done,33);
  assert.equal(pattern.design.name,'Desert bloom');
  await use('#undoJump');
  await row(54,407);
  await use('#previous');
  await row(53,418);
  await use('#next');
  await row(54,407);
  await p.fill('#rowNumber','34');
  await p.locator('#rowNumber').press('Enter');
  await row(34,627);
  await fresh('apps/fieldwork/');
  await use('#library');
  await p.setInputFiles('#file',{name:'bracelet.loomlet.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(pattern))});
  await p.waitForSelector('#current');
  await row(34,627);
  assert.deepEqual(await download(),pattern);
  await use('#undoJump');
  await row(54,407);
  await p.locator('#strip').press('ArrowRight');
  await row(55,396);
  await p.locator('#strip').press('Home');
  await row(1,990);
  await p.locator('#strip').press('End');
  await row(90,11);
  await use('#next');
  assert.equal(await p.innerText('#current'),'Bracelet complete');
  await p.fill('#rowNumber','34');
  await use('#seek button[type=submit]');
  await row(34,627);
  await use('#undoJump');
  assert.equal(await p.innerText('#current'),'Bracelet complete');
  console.log('Loomlet',width,'54 → 34, EAAAFBFAAAE / 627, offline, transfer and undo → 54 / 407, single steps, first and last rows');
}

async function queue() {
  const pick = async id=>{
    const checkbox = p.locator('[data-batch-id="REL-'+id+'"]');
    if(width===1440)await checkbox.press('Space');
    else await checkbox.tap();
  };
  const assigned = id=>p.inputValue('[data-owner-id="REL-'+id+'"]');
  const csv = async full=>{
    if(full)await use('#export-options summary');
    const text = await down(full?'#export-original':'#export');
    const [header,...lines]=text.trim().split('\n');
    assert.equal(header,'id,title,service,owner,status'+(full?'':',notes'));
    const rows = lines.map(line=>line.slice(1,-1).split('","'));
    rows.forEach(row=>assert.equal(row.length,full?5:6));
    return rows;
  };
  await use('[data-filter=archived]');
  assert.equal(await p.innerText('.empty h2'),'No archived releases');
  await use('#clear');
  await use('[data-filter=blocked]');
  const original = await csv(true),blocked=await csv(false);
  assert.equal(original.length,8);
  assert.deepEqual(blocked.map(r=>[r[0],r[3]]),[['REL-107','Alex'],['REL-105','Nora'],['REL-103','Mina']]);
  await use('#dismiss');
  await pick(107);
  await pick(105);
  await settle();
  await shot('queue-after');
  await p.reload();
  assert.equal(await p.locator('#queue input:checked').count(),2);
  await use('#assign-open');
  await p.selectOption('#batch-owner','Mina');
  await shot('queue-review');
  await use('#cancel-assign');
  assert.equal(await assigned(107),'Alex');
  await use('#assign-open');
  await p.selectOption('#batch-owner','Mina');
  await use('#assign-submit');
  await settle();
  await shot('queue-saved');
  await p.reload();
  assert.equal(await assigned(105),'Mina');
  assert.equal(await assigned(107),'Mina');
  const expected = rows=>rows.map(row=>['REL-107','REL-105'].includes(row[0])?row.with(3,'Mina'):row);
  assert.deepEqual(await csv(false),expected(blocked));
  assert.deepEqual(await csv(true),expected(original));
  await use('#undo');
  await p.reload();
  assert.equal(await p.getAttribute('[data-filter=blocked]','aria-pressed'),'true');
  assert.deepEqual(await csv(false),blocked);
  assert.deepEqual(await csv(true),original);
  // Make the unselected owner different from the batch destination.
  await p.selectOption('[data-owner-id="REL-103"]','Alex');
  await pick(107);
  await pick(105);
  await use('#assign-open');
  await p.selectOption('#batch-owner','Mina');
  await use('#assign-submit');
  await p.reload();
  assert.equal(await assigned(103),'Alex');
  await use('#undo');
  assert.equal(await assigned(103),'Alex');
  await p.selectOption('[data-owner-id="REL-103"]','Mina');
  await pick(107);
  await pick(105);
  await p.fill('#search','Billing');
  assert.equal(await p.innerText('#assign-open'),'Assign (1)');
  await p.fill('#search','x-nothing-y');
  assert(!await p.isVisible('#assign-open'));
  await use('#clear');
  await use('[data-id="REL-105"]');
  await use('#archive');
  await use('#undo');
  assert.deepEqual(await csv(true),original);
  console.log('Release Queue',width,'2 selected, 8 total/3 filtered, cancel, reload, undo, hidden rows excluded, archive and restore');
}

async function scene(next) {
  const selector = 'button[data-scene="'+next+'"]:visible';
  if(!await p.locator(selector).count()) {
    if(await p.isVisible('#back-notes'))await use('#back-notes');
    if(!await p.isVisible('.scene-picker>summary')&&await p.isVisible('#back-inbox'))await use('#back-inbox');
    await use('.scene-picker>summary');
  }
  await use(selector);
}
async function fixture(file='scripts/fixtures/stillwork-workspace.json') {
  await use('.demo-options>summary');
  const loading = p.waitForEvent('filechooser');
  await use('#import-workspace');
  await (await loading).setFiles(file);
  await p.locator('#notes-import-dialog').waitFor({state:'visible'});
  await use('#confirm-notes-import');
  await p.locator('#notes-import-dialog').waitFor({state:'hidden'});
}

async function stillwork() {
  const backup = async()=>{
    await use('.demo-options>summary');
    return JSON.parse(await down('#export-workspace'));
  };
  const ticket = data=>data.workspace.tickets.find(t=>t.id===1041);
  const draft = 'Please review the last draft.';
  const reply = p.locator('#reply-text');
  const resume = async()=>{
    await settle();
    assert.equal(await reply.inputValue(),draft);
    assert.equal(await p.getAttribute('[data-ticket="1041"]','aria-pressed'),'true');
    assert.deepEqual(await reply.evaluate(el=>[el===document.activeElement,el.selectionStart,el.selectionEnd]),[true,draft.length-3,draft.length]);
    if(width<500) {
      assert(!await p.isVisible('.inbox-list-panel'));
      assert(await p.isVisible('.thread'));
    }
    const box = await reply.boundingBox();
    assert(box.y>=0&&box.y+box.height<=p.viewportSize().height+1);
  };
  assert(await p.isVisible('#inbox-start-form'));
  await fixture();
  const metrics = await geometry();
  console.log('Stillwork workspace',width,metrics.workspace.visibleHeight,metrics.records.fullyVisible);
  assert.equal(metrics.pageOverflowPx,0);
  assert(metrics.workspace.visibleHeight>=p.viewportSize().height-64);
  assert(metrics.records.fullyVisible>=({1440:5,390:4,320:2})[width]);
  await p.fill('#inbox-search','no such conversation');
  assert.equal(await p.locator('[data-ticket]').count(),0);
  await p.fill('#inbox-search','');
  await use('[data-ticket="1041"]');
  await use('#jump-reply');
  await reply.fill(draft);
  await reply.press('End');
  for(let i=0;i<3;i++)await reply.press('Shift+ArrowLeft');
  assert.equal(await p.textContent('[data-ticket="1041"] .ticket-draft'),'Draft');
  assert.equal(await p.textContent('[data-ticket="1041"] .ticket-preview'),draft);
  await scene('editor');
  await scene('inbox');
  await resume();
  await shot('stillwork-after');
  await scene('analytics');
  await p.reload();
  await scene('inbox');
  await resume();
  const saved = await backup();
  assert.equal(ticket(saved).draft,draft);
  if(width===1440)await reply.press('Control+Enter');
  else await use('#send-reply');
  await p.reload();
  assert.equal(await reply.inputValue(),'');
  assert.equal(await p.innerText('.sent-message p'),draft);
  const text = await down('[data-download-reply="0"]');
  assert(text.includes('Leo Martin')&&text.includes('#1041')&&text.endsWith(draft));
  await use('.thread-actions summary');
  await use('#archive-ticket');
  assert.equal(await p.locator('[data-ticket="1041"]').count(),0);
  await use('#toast button');
  await p.reload();
  assert.equal(await p.innerText('.sent-message p'),draft);
  const after = await backup();
  assert.equal(ticket(after).status,'waiting');
  assert.deepEqual(ticket(after).replies,[draft]);
  assert.equal(ticket(after).draft,'');
  assert.deepEqual(after.workspace.tickets.filter(t=>t.id!==1041),saved.workspace.tickets.filter(t=>t.id!==1041));
  assert.deepEqual(after.workspace.notes,saved.workspace.notes);
  await fresh('demo/?scene=inbox&mode=after');
  await fixture({name:'workspace.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
  assert.deepEqual((await backup()).workspace,saved.workspace);
  await use('[data-ticket="1041"]');
  assert.equal(await p.inputValue('#reply-text'),draft);
  console.log('Stillwork',width,'#1041, draft and selection on return, save, text download, archive/undo, transfer');
}
async function geometry() {
  await p.goto(url+'demo/?scene=inbox&mode=after&compare=1&embed=1');
  await p.evaluate(()=>document.fonts.ready);
  await settle();
  return await p.evaluate(measureWorkspace,{workspace:'[data-workspace]',records:'[data-record]'});
}

try {
  console.log('Chrome', browser.version());
  for (const [app,flow] of Object.entries(flows)) {
    if (appName && app!==appName) continue;
    for (const viewport of viewports) {
      width = viewport[0];
      p = await open(app==='demo' ? 'demo/?scene=inbox&mode=after&compare=1' : 'apps/'+app+'/', viewport);
      try {
        await flow();
      } catch (error) {
        console.error(app, width, error);
        await shot(app+'-failed');
        throw error;
      } finally {
        await p.context().close();
      }
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.close();
}

