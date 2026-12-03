import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, extname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docs = resolve(root, 'docs');
const channel = process.env.BROWSER_CHANNEL || 'chrome';
let server;
let baseURL = process.env.BASE_URL;
if (!baseURL) {
  const mime = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
  server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const target = resolve(docs, '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''));
      if (relative(docs, target).startsWith('..' + sep)) { res.writeHead(403); res.end(); return; }
      const data = await readFile(target);
      res.writeHead(200, {'Content-Type':mime[extname(target)] || 'application/octet-stream'});
      res.end(data);
    } catch { res.writeHead(404); res.end('Not found'); }
  });
  await new Promise((accept, reject) => { server.once('error', reject); server.listen(Number(process.env.PORT || 8765), '127.0.0.1', accept); });
  baseURL = 'http://127.0.0.1:' + server.address().port + '/';
}
baseURL = baseURL.replace(/\/?$/, '/');
await mkdir(resolve(docs, 'assets'), {recursive:true});

const consoleErrors = [];
const checks = [];
const measurements = {
  generatedAt: new Date().toISOString(),
  environment: {browser:'', channel, deviceScaleFactor:1, reducedMotion:'reduce'},
  method: {
    dataset:'Built-in synthetic data, fresh browser context for each screenshot.',
    desktop:'1440 × 900 CSS pixels, embed=1, initial selection, initial scroll, no edits.',
    mobile:'390 × 844 CSS pixels, touch context, embed=1; first item opened in inbox and editor.',
    workspace:'Bounding box of [data-workspace], with visible height clipped to viewport and scrolling/hidden ancestors.',
    records:'Fully visible [data-record] rows only, clipped independently on each axis by viewport and scrolling/hidden ancestors. Initial scroll position.',
    editor:'Rendered #note-body height; the initial editor content and font size are identical across layouts.',
    scope:'Rendered geometry and completed demo interactions.'
  },
  desktop:{},
  mobile:{},
  checks,
  consoleErrors
};
let browser;

function demoURL(scene, mode = 'after', embed = false) {
  return new URL('demo/?scene=' + scene + '&mode=' + mode + (embed ? '&embed=1' : ''), baseURL).href;
}
async function session(viewport = {width:1440,height:900}, storageFailure = false, touch = false) {
  const context = await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',isMobile:touch,hasTouch:touch,acceptDownloads:true});
  if (storageFailure) {
    await context.addInitScript(() => {
      Storage.prototype.setItem = function () { throw new DOMException('Storage disabled for this isolated test', 'QuotaExceededError'); };
    });
  }
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', error => consoleErrors.push({url:page.url(),type:'pageerror',message:error.message}));
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push({url:page.url(),type:'console',source:message.location().url,message:message.text()}); });
  return {context,page};
}
async function open(page, url) {
  await page.goto(url, {waitUntil:'load'});
  await page.locator('.app-shell').waitFor({state:'visible'});
  await page.evaluate(async () => { await document.fonts.ready; await new Promise(requestAnimationFrame); });
}
async function textIncludes(page, selector, text) {
  await page.waitForFunction(({selector,text}) => document.querySelector(selector)?.textContent.includes(text), {selector,text});
}
async function visible(page, selector) { await page.locator(selector).waitFor({state:'visible'}); }
async function noOverflow(page) {
  const widths = await page.evaluate(() => ({viewport:document.documentElement.clientWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
  assert.ok(widths.document <= widths.viewport + 1 && widths.body <= widths.viewport + 1, 'Unexpected horizontal page overflow: ' + JSON.stringify(widths));
}
async function measure(page) {
  return page.evaluate(() => {
    const clipValues = new Set(['auto','scroll','hidden','clip']);
    function geometry(el) {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (!r.width || !r.height || style.display === 'none' || style.visibility === 'hidden') return null;
      let left = 0, top = 0, right = innerWidth, bottom = innerHeight;
      for (let p = el.parentElement; p; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (s.display === 'none' || s.visibility === 'hidden') return null;
        const b = p.getBoundingClientRect();
        if (clipValues.has(s.overflowX)) { left=Math.max(left,b.left+p.clientLeft); right=Math.min(right,b.left+p.clientLeft+p.clientWidth); }
        if (clipValues.has(s.overflowY)) { top=Math.max(top,b.top+p.clientTop); bottom=Math.min(bottom,b.top+p.clientTop+p.clientHeight); }
      }
      return {
        top:r.top,left:r.left,width:r.width,height:r.height,
        visibleHeight:Math.max(0,Math.min(r.bottom,bottom)-Math.max(r.top,top)),
        visibleWidth:Math.max(0,Math.min(r.right,right)-Math.max(r.left,left)),
        fullyVisible:r.top>=top-.5&&r.bottom<=bottom+.5&&r.left>=left-.5&&r.right<=right+.5
      };
    }
    const workspace = geometry(document.querySelector('[data-workspace]'));
    const records = [...document.querySelectorAll('[data-record]')].map(geometry);
    const editor = geometry(document.querySelector('#note-body'));
    const primaryText = document.querySelector('#note-body') || document.querySelector('.message') || document.querySelector('td');
    const round = n => n === null ? null : Math.round(n*100)/100;
    return {
      viewport:{width:innerWidth,height:innerHeight},
      workspaceTopPx:round(workspace?.top ?? null),
      workspaceHeightPx:round(workspace?.height ?? null),
      workspaceVisibleHeightPx:round(workspace?.visibleHeight ?? null),
      workspaceViewportPercent:round(workspace ? workspace.visibleHeight/innerHeight*100 : null),
      fullyVisibleRecordRows:records.filter(r=>r?.fullyVisible).length,
      totalRecordRows:records.length,
      editorTextHeightPx:round(editor?.height ?? null),
      editorVisibleTextHeightPx:round(editor?.visibleHeight ?? null),
      primaryTextFontSizePx:primaryText ? parseFloat(getComputedStyle(primaryText).fontSize) : null,
      pageOverflowPx:Math.max(document.documentElement.scrollWidth-innerWidth,document.body.scrollWidth-innerWidth,0)
    };
  });
}
async function saveReport() {
  await writeFile(resolve(docs,'measurements.json'), JSON.stringify(measurements,null,2)+'\n');
}
async function test(name, task) {
  try { await task(); checks.push({name,status:'passed'}); console.log('PASS ' + name); }
  catch (error) { checks.push({name,status:'failed',detail:error.message}); console.error('FAIL ' + name + ': ' + error.message); }
  await saveReport();
}
async function readDownload(download) {
  assert.equal(await download.failure(),null);
  const stream = await download.createReadStream();
  let result = '';
  for await (const part of stream) result += part.toString('utf8');
  return result;
}

try {
  browser = await chromium.launch({channel,headless:true,args:['--disable-dev-shm-usage']});
  measurements.environment.browser = browser.version();

  await test('desktop comparison screenshots and clipped workspace measurements', async () => {
    for (const scene of ['inbox','editor','analytics']) {
      measurements.desktop[scene] = {};
      for (const mode of ['before','after']) {
        const {context,page} = await session();
        try {
          await open(page,demoURL(scene,mode,true));
          await noOverflow(page);
          measurements.desktop[scene][mode] = await measure(page);
          measurements.desktop[scene][mode].screenshot = 'assets/' + scene + '-' + mode + '.png';
          await page.screenshot({path:resolve(docs,'assets',scene+'-'+mode+'.png'),fullPage:false});
        } finally { await context.close(); }
      }
    }
  });
  await test('mobile screenshots at 390 × 844', async () => {
    for (const scene of ['inbox','editor','analytics']) {
      const {context,page} = await session({width:390,height:844},false,true);
      try {
        await open(page,demoURL(scene,'after',true));
        if (scene==='inbox') await page.locator('[data-ticket]').first().click();
        if (scene==='editor') await page.locator('[data-note]').first().click();
        await noOverflow(page);
        measurements.mobile[scene] = await measure(page);
        measurements.mobile[scene].screenshot = 'assets/' + scene + '-mobile.png';
        await page.screenshot({path:resolve(docs,'assets',scene+'-mobile.png'),fullPage:false});
      } finally { await context.close(); }
    }
  });
  await test('public landing page loads with a working embedded demo', async () => {
    const {context,page} = await session();
    try {
      await page.goto(baseURL,{waitUntil:'load'});
      assert.match(await page.title(),/Productive UI/);
      await page.locator('h1').waitFor({state:'visible'});
      const frame = page.frameLocator('#demo-frame');
      await frame.locator('[data-ticket]').first().waitFor({state:'visible'});
      await page.locator('[data-scene="editor"]').click();
      await frame.locator('#note-body').waitFor({state:'visible'});
      const unsaved = 'An unsaved draft must survive a layout comparison.';
      await frame.locator('#note-body').fill(unsaved);
      await page.locator('[data-mode="before"]').click();
      await frame.locator('body.mode-before').waitFor({state:'visible'});
      assert.equal(await frame.locator('#note-body').inputValue(),unsaved);
      await page.locator('[data-mode="after"]').click();
      await frame.locator('body.mode-after').waitFor({state:'visible'});
      assert.equal(await frame.locator('#note-body').inputValue(),unsaved);
      await page.locator('[data-scene="analytics"]').click();
      await frame.locator('#date-range').waitFor({state:'visible'});
      await page.locator('[data-scene="inbox"]').click();
      await frame.locator('#inbox-search').waitFor({state:'visible'});
      await noOverflow(page);
      await page.evaluate(() => window.scrollTo({top:0,left:0,behavior:'instant'}));
      await page.evaluate(() => new Promise(requestAnimationFrame));
      await page.screenshot({path:resolve(docs,'assets','site.png'),fullPage:true});
    } finally { await context.close(); }
  });
  await test('inbox: search → reply → reload → archive → undo → reload', async () => {
    const {context,page} = await session();
    try {
      await open(page,demoURL('inbox'));
      await page.locator('#inbox-search').fill('Maya');
      assert.equal(await page.locator('[data-ticket]').count(),1);
      await page.locator('[data-ticket="1042"]').click();
      const reply = 'Monday works. Please keep the review notes here.';
      await page.locator('#reply-text').fill(reply);
      await page.locator('#send-reply').click();
      await textIncludes(page,'.sent-message',reply);
      assert.equal(await page.locator('#reply-text').inputValue(),'');
      await page.reload({waitUntil:'load'});
      await textIncludes(page,'.sent-message',reply);
      await page.locator('#archive-ticket').click();
      await textIncludes(page,'#toast','Conversation archived.');
      assert.equal(await page.locator('[data-ticket="1042"]').count(),0);
      await page.locator('#toast button').click();
      assert.equal(await page.locator('[data-ticket="1042"]').count(),1);
      await page.reload({waitUntil:'load'});
      await textIncludes(page,'.sent-message',reply);
      assert.equal(await page.locator('[data-ticket="1042"]').count(),1);
      await noOverflow(page);
    } finally { await context.close(); }
  });
  await test('inbox: empty search and restoring the full result list', async () => {
    const {context,page} = await session();
    try {
      await open(page,demoURL('inbox'));
      const count = await page.locator('[data-ticket]').count();
      await page.locator('#inbox-search').fill('no-such-conversation-qa');
      assert.equal(await page.locator('[data-ticket]').count(),0);
      await textIncludes(page,'#ticket-list','No conversations');
      await page.locator('#inbox-search').fill('');
      assert.equal(await page.locator('[data-ticket]').count(),count);
    } finally { await context.close(); }
  });
  await test('editor: save → reload → undo → new note → save → reload', async () => {
    const {context,page} = await session();
    try {
      await open(page,demoURL('editor'));
      const content = '# Verified note\n\nKeep the useful content visible.';
      await page.locator('#note-body').fill(content);
      await textIncludes(page,'#save-state','Unsaved changes');
      await page.locator('#save-note').click();
      await textIncludes(page,'#save-state','Saved');
      await page.reload({waitUntil:'load'});
      assert.equal(await page.locator('#note-body').inputValue(),content);
      await page.locator('#note-body').fill(content+'\nAn accidental edit.');
      await page.locator('#undo-edit').click();
      assert.equal(await page.locator('#note-body').inputValue(),content);
      await page.locator('#new-note').click();
      await page.locator('#note-title').fill('A new saved note');
      await page.locator('#note-body').fill('A fresh document with readable content.');
      await page.locator('#save-note').click();
      await page.reload({waitUntil:'load'});
      assert.equal(await page.locator('#note-title').inputValue(),'A new saved note');
      assert.equal(await page.locator('#note-body').inputValue(),'A fresh document with readable content.');
    } finally { await context.close(); }
  });
  await test('editor: saving B and an inbox draft leaves A unsaved', async () => {
    const {context,page} = await session();
    try {
      await open(page,demoURL('editor'));
      const originalA = await page.locator('#note-body').inputValue();
      await page.locator('#note-body').fill('Draft A has not been saved.');
      await page.locator('[data-note="2"]').click();
      await page.locator('#note-body').fill('Document B has been saved explicitly.');
      await page.locator('#save-note').click();
      await page.locator('[data-note="1"]').click();
      await textIncludes(page,'#save-state','Unsaved changes');
      await page.locator('[data-nav="inbox"]').click();
      await page.locator('#reply-text').fill('An independent inbox draft.');
      await page.locator('[data-nav="editor"]').click();
      assert.equal(await page.locator('#note-body').inputValue(),'Draft A has not been saved.');
      await textIncludes(page,'#save-state','Unsaved changes');
      await page.reload({waitUntil:'load'});
      assert.equal(await page.locator('#note-body').inputValue(),originalA);
      await page.locator('[data-note="2"]').click();
      assert.equal(await page.locator('#note-body').inputValue(),'Document B has been saved explicitly.');
      await page.locator('[data-nav="inbox"]').click();
      assert.equal(await page.locator('#reply-text').inputValue(),'An independent inbox draft.');
    } finally { await context.close(); }
  });
  await test('storage failure: editor remains unsaved and reply draft survives', async () => {
    const {context,page} = await session({width:1440,height:900},true);
    try {
      await open(page,demoURL('editor'));
      await page.locator('#note-body').fill('Keep this draft when storage fails.');
      await page.locator('#save-note').click();
      await textIncludes(page,'#save-state','Unsaved changes');
      await textIncludes(page,'#toast','Browser storage is unavailable');
      await visible(page,'#toast');
      assert.equal(await page.locator('#note-body').inputValue(),'Keep this draft when storage fails.');
      await page.locator('[data-nav="inbox"]').click();
      await page.locator('#reply-text').fill('Do not lose this reply draft.');
      await page.locator('#send-reply').click();
      await textIncludes(page,'#toast','Browser storage is unavailable');
      await visible(page,'#toast');
      assert.equal(await page.locator('#reply-text').inputValue(),'Do not lose this reply draft.');
      assert.equal(await page.locator('.sent-message').count(),0);
    } finally { await context.close(); }
  });
  await test('storage failure: archive and undo show accurate in-tab feedback', async () => {
    const {context,page} = await session({width:1440,height:900},true);
    try {
      await open(page,demoURL('inbox'));
      await page.locator('#archive-ticket').click();
      await textIncludes(page,'#toast','archived in this tab');
      await visible(page,'#toast');
      await page.locator('#toast button').click();
      assert.equal(await page.locator('[data-ticket="1042"]').count(),1);
      await textIncludes(page,'#toast','restored in this tab');
      await visible(page,'#toast');
    } finally { await context.close(); }
  });
  await test('analytics: 7/14/30 days, summary values, missing observation, CSV export', async () => {
    const {context,page} = await session();
    try {
      await open(page,demoURL('analytics'));
      for (const range of [7,14,30]) {
        await page.locator('#date-range').selectOption(String(range));
        assert.equal(await page.locator('tbody tr').count(),range);
        const rows = await page.locator('tbody tr').evaluateAll(elements=>elements.map(el=>[...el.querySelectorAll('td')].map(td=>td.textContent.trim())));
        assert.deepEqual(rows[0],['Nov 30','124','92','20']);
        assert.equal(rows.at(-1)[0],'Nov '+(31-range));
        assert.deepEqual(rows.find(r=>r[0]==='Nov 25'),['Nov 25','67','—','—']);
        const sum = rows.reduce((total,row)=>total+(row[2]==='—'?0:Number(row[2])),0);
        assert.equal((await page.locator('.metric-value').first().innerText()).replaceAll(',',''),String(sum));
        await textIncludes(page,'.metric-grid',String(range-1)+' reporting days');
        assert.equal(await page.locator('.chart-area svg circle').count(),range-1);
        assert.equal(await page.locator('.chart-area svg path').count(),2);
        const downloadPromise = page.waitForEvent('download',{timeout:12000});
        await page.locator('#export-data').click();
        const download = await downloadPromise;
        assert.equal(download.suggestedFilename(),'stillwork-demo-'+range+'-days.csv');
        const csv = await readDownload(download);
        const lines = csv.trimEnd().split('\n');
        assert.equal(lines.length,range+1);
        assert.equal(lines[0],'date,incoming,resolved,first_reply_minutes');
        assert.equal(lines.at(-1),'2026-11-30,124,92,20');
        assert.equal(lines.find(line=>line.startsWith('2026-11-25,')),'2026-11-25,67,,');
        for (const row of rows) {
          const day = row[0].replace('Nov ','').padStart(2,'0');
          assert.ok(lines.includes(['2026-11-'+day,...row.slice(1).map(value=>value==='—'?'':value)].join(',')));
        }
        await page.locator('[data-view="table"]').click();
        assert.equal(await page.locator('.chart-card').isVisible(),false);
        assert.equal(await page.locator('tbody tr').count(),range);
        await page.locator('[data-view="chart"]').click();
        await visible(page,'.chart-card');
        await noOverflow(page);
      }
    } finally { await context.close(); }
  });
  await test('mobile: inbox and editor list → detail → back; analytics controls', async () => {
    const {context,page} = await session({width:390,height:844},false,true);
    try {
      await open(page,demoURL('inbox'));
      await visible(page,'.inbox-list-panel');
      assert.equal(await page.locator('.thread').isVisible(),false);
      await page.locator('[data-ticket="1042"]').click();
      await visible(page,'#reply-text');
      await page.locator('#reply-text').fill('A reply from the mobile layout.');
      await page.locator('#send-reply').click();
      await textIncludes(page,'.sent-message','A reply from the mobile layout.');
      await page.locator('#back-inbox').click();
      await visible(page,'.inbox-list-panel');
      await noOverflow(page);
      await page.locator('[data-scene="editor"]').click();
      await visible(page,'.notes-panel');
      await page.locator('[data-note="1"]').click();
      await visible(page,'#note-body');
      await page.locator('#note-body').fill('Saved from the mobile editor.');
      await page.locator('#save-note').click();
      await textIncludes(page,'#save-state','Saved');
      await page.locator('#back-notes').click();
      await visible(page,'.notes-panel');
      await noOverflow(page);
      await page.locator('[data-scene="analytics"]').click();
      await page.locator('#date-range').selectOption('7');
      await page.locator('[data-view="table"]').click();
      assert.equal(await page.locator('tbody tr').count(),7);
      await noOverflow(page);
    } finally { await context.close(); }
  });
  await test('no application console errors', async () => { assert.deepEqual(consoleErrors,[]); });
} catch (error) {
  checks.push({name:'test setup',status:'failed',detail:error.stack || error.message});
  console.error(error);
} finally {
  await saveReport();
  if (browser) await browser.close();
  if (server) await new Promise(resolve => server.close(resolve));
}
const failed = checks.filter(check=>check.status==='failed');
console.log(JSON.stringify({passed:checks.length-failed.length,failed:failed.length,measurements:'docs/measurements.json',failures:failed},null,2));
process.exitCode = failed.length ? 1 : 0;
