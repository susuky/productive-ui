import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, extname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { measureWorkspace } from '../skills/productive-ui/scripts/measure-workspace.mjs';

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
  await new Promise((accept, reject) => { server.once('error', reject); server.listen(Number(process.env.PORT || 0), '127.0.0.1', accept); });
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
    editor:'Rendered #note-body height; the initial editor content is identical; the release records each rendered font size separately.',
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
async function chooseScene(page, scene) {
  const selector = '[data-scene="' + scene + '"]:visible';
  if (!(await page.locator(selector).count())) {
    if (await page.locator('#back-notes').isVisible()) await page.locator('#back-notes').click();
    await page.getByLabel('Choose workspace', {exact:true}).click();
  }
  await page.locator(selector).click();
}
async function chooseMode(page, mode) {
  const control = page.locator('[data-mode="' + mode + '"]');
  if (!(await control.isVisible())) {
    await page.getByLabel('Workspace options', {exact:true}).click();
  }
  await control.click();
}
async function togglePreview(page) {
  const control = page.locator('#preview-note');
  if (!(await control.isVisible())) {
    await page.getByLabel('Document actions', {exact:true}).click();
  }
  await control.click();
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
  const primary = await page.locator('#note-body').count() ? '#note-body' :
    await page.locator('.message').count() ? '.message' : 'td';
  const m = await page.evaluate(measureWorkspace, {workspace:'[data-workspace]',records:'[data-record]',text:primary});
  const editor = primary === '#note-body' ? m.primaryText.bounds : null;
  return {
    viewport:{width:m.viewport.width,height:m.viewport.height},
    workspaceTopPx:m.workspace.top,
    workspaceHeightPx:m.workspace.height,
    workspaceVisibleHeightPx:m.workspace.visibleHeight,
    workspaceViewportPercent:m.workspaceShare.heightPercent,
    workspaceAreaPercent:m.workspaceShare.areaPercent,
    fullyVisibleRecordRows:m.records.fullyVisible,
    totalRecordRows:m.records.total,
    editorTextHeightPx:editor?.height??null,
    editorVisibleTextHeightPx:editor?.visibleHeight??null,
    primaryTextFontSizePx:m.primaryText.fontSizePx,
    pageOverflowPx:m.pageOverflowPx
  };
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
      await chooseScene(page,'editor');
      await frame.locator('#note-body').waitFor({state:'visible'});
      const unsaved = 'An unsaved draft must survive a layout comparison.';
      await frame.locator('#note-body').fill(unsaved);
      await chooseMode(page,'before');
      await frame.locator('body.mode-before').waitFor({state:'visible'});
      assert.equal(await frame.locator('#note-body').inputValue(),unsaved);
      await chooseMode(page,'after');
      await frame.locator('body.mode-after').waitFor({state:'visible'});
      assert.equal(await frame.locator('#note-body').inputValue(),unsaved);
      await chooseScene(page,'analytics');
      await frame.locator('#date-range').waitFor({state:'visible'});
      await chooseScene(page,'inbox');
      await frame.locator('#inbox-search').waitFor({state:'visible'});
      await chooseScene(page,'editor');
      assert.equal(await frame.locator('#note-body').inputValue(),unsaved);
      await page.waitForFunction(()=>document.querySelector('[data-scene="editor"]').getAttribute('aria-pressed')==='true');
      assert.match(await page.locator('#open-demo').getAttribute('href'),/scene=editor/);
      await chooseScene(page,'inbox');
      await frame.locator('[data-ticket="1041"]').click();
      assert.equal(await frame.locator('[data-ticket="1041"]').getAttribute('aria-pressed'),'true');
      await page.waitForFunction(()=>document.querySelector('[data-scene="inbox"]').getAttribute('aria-pressed')==='true');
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
      await page.reload({waitUntil:'load'});
      assert.equal(await page.locator('#note-title').inputValue(),'A new saved note');
      assert.equal(await page.locator('#note-body').inputValue(),'A fresh document with readable content.');
      await textIncludes(page,'#save-state','Unsaved changes');
      await page.locator('#save-note').click();
      await page.reload({waitUntil:'load'});
      assert.equal(await page.locator('#note-title').inputValue(),'A new saved note');
      assert.equal(await page.locator('#note-body').inputValue(),'A fresh document with readable content.');
    } finally { await context.close(); }
  });
  await test('editor: saving B and an inbox draft preserves A across reload', async () => {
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
      await chooseScene(page,'inbox');
      await page.locator('#reply-text').fill('An independent inbox draft.');
      await chooseScene(page,'editor');
      assert.equal(await page.locator('#note-body').inputValue(),'Draft A has not been saved.');
      await textIncludes(page,'#save-state','Unsaved changes');
      await page.reload({waitUntil:'load'});
      assert.equal(await page.locator('#note-body').inputValue(),'Draft A has not been saved.');
      await textIncludes(page,'#save-state','Unsaved changes');
      await page.locator('#undo-edit').click();
      assert.equal(await page.locator('#note-body').inputValue(),originalA);
      await textIncludes(page,'#save-state','Saved');
      await page.locator('[data-note="2"]').click();
      assert.equal(await page.locator('#note-body').inputValue(),'Document B has been saved explicitly.');
      await chooseScene(page,'inbox');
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
      await chooseScene(page,'inbox');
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

  await test('editor: preview, outline, edit and keyboard save preserve the document', async () => {
    const {context,page}=await session();
    try {
      await open(page,demoURL('editor'));
      const original=await page.locator('#note-body').inputValue();
      await togglePreview(page);
      assert.equal(await page.locator('#document-preview h2').first().textContent(),'The goal');
      assert.equal(await page.locator('#note-body').inputValue(),original);
      await togglePreview(page);
      const revised=original+'\n\n# A deliberate edit\nA **clear** preview keeps the source intact.\n- Camera\n- Notebook\n## Next step\nKeep the handoff readable.';
      await page.locator('#note-body').fill(revised);
      await togglePreview(page);
      assert.equal(await page.locator('#document-preview strong').textContent(),'clear');
      assert.equal(await page.locator('#document-preview h2').filter({hasText:'A deliberate edit'}).textContent(),'A deliberate edit');
      assert.equal(await page.locator('#document-preview p').filter({hasText:'A clear preview'}).textContent(),'A clear preview keeps the source intact.');
      assert.deepEqual(await page.locator('#document-preview ul').last().locator('li').allTextContents(),['Camera','Notebook']);
      assert.equal(await page.locator('#document-preview h2').last().textContent(),'Next step');
      await page.locator('#outline-links').getByRole('button',{name:'A deliberate edit',exact:true}).click();
      assert.equal(await page.evaluate(()=>document.activeElement.textContent),'A deliberate edit');
      await chooseMode(page,'before');
      assert.equal(await page.locator('#document-preview').isVisible(),true);
      assert.equal(await page.locator('#note-body').inputValue(),revised);
      await chooseMode(page,'after');
      await page.keyboard.press('Control+s');
      await textIncludes(page,'#save-state','Saved');
      await page.reload();
      assert.equal(await page.locator('#note-body').inputValue(),revised);
      await noOverflow(page);
    } finally {await context.close();}
  });

  await test('review regressions: narrow titles, reachable feedback and a visible mobile trend', async () => {
    for (const embed of [false,true]) {
      const {context,page}=await session({width:320,height:568},false,true);
      try {
        await open(page,demoURL('editor','after',embed));
        await page.locator('[data-note="1"]').click();
        const title='Research notes for the next product planning session';
        await page.locator('#note-title').fill(title);
        const box=await page.locator('#note-title').evaluate(e=>({height:e.clientHeight,scroll:e.scrollHeight}));
        assert.ok(box.height>=60 && box.scroll<=box.height+1,'Long title wraps without clipped text');
        await page.getByLabel('Document actions', {exact:true}).click();
        const outline=await page.locator('.outline-menu summary').boundingBox();
        assert.ok(outline.x>=0 && outline.x+outline.width<=320 && outline.width>=44);
        await page.getByLabel('Document actions', {exact:true}).click();
        await page.locator('#save-note').click();
        await page.reload();
        await page.locator('[data-note="1"]').click();
        assert.equal(await page.locator('#note-title').inputValue(),title);
        await page.setViewportSize({width:390,height:640});
        await noOverflow(page);
        await open(page,demoURL('analytics','after',embed));
        await page.setViewportSize({width:320,height:568});
        const plot=await page.locator('.chart-area').boundingBox();
        assert.ok(plot.y+plot.height<=568,'Full trend is visible on the first short-phone frame: '+JSON.stringify(plot));
        await noOverflow(page);
      } finally { await context.close(); }
    }
    for(const scene of ['editor','inbox']){
      const {context,page}=await session({width:320,height:568},true,true);
      try {
        await open(page,demoURL(scene));
        await page.locator(scene==='editor'?'[data-note="1"]':'[data-ticket="1042"]').click();
        await page.locator(scene==='editor'?'#note-body':'#reply-text').fill('Keep this draft after a failed write.');
        const action=scene==='editor'?'#save-note':'#send-reply';
        await page.locator(action).click();
        await visible(page,'#toast');
        const notice=await page.locator('#toast').boundingBox(),button=await page.locator(action).boundingBox();
        assert.ok(notice.y+notice.height<=button.y || button.y+button.height<=notice.y,'Feedback leaves the primary action clear');
        await page.locator(action).click();
        if(scene==='editor')await togglePreview(page);
        else assert.equal(await page.locator('#reply-text').inputValue(),'Keep this draft after a failed write.');
      } finally { await context.close(); }
    }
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
        assert.equal(await page.locator('.chart-area .chart-bar').count(),range-1);
        assert.equal(await page.locator('.chart-area .chart-missing').count(),1);
        assert.equal(await page.locator('.chart-area .chart-missing').getAttribute('data-day'),'25');
        assert.equal(await page.locator('.chart-area svg path').count(),0);
        const bars=await page.locator('.chart-bar').evaluateAll(nodes=>nodes.map(n=>({day:Number(n.dataset.day),y:Number(n.getAttribute('y')),height:Number(n.getAttribute('height')),title:n.textContent})));
        const zero=bars[0].y+bars[0].height,scale=bars.find(b=>b.day===30).height/92;
        for(const bar of bars){const value=Number(rows.find(row=>row[0]==='Nov '+bar.day)[2]);assert.ok(Math.abs(bar.y+bar.height-zero)<.01);assert.ok(Math.abs(bar.height-value*scale)<.01);assert.ok(bar.title.includes(String(value)+' resolved conversations'))}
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
      await chooseScene(page,'editor');
      await visible(page,'.notes-panel');
      await page.locator('[data-note="1"]').click();
      await visible(page,'#note-body');
      await page.locator('#note-body').fill('Saved from the mobile editor.');
      await page.locator('#save-note').click();
      await textIncludes(page,'#save-state','Saved');
      await page.locator('#back-notes').click();
      await visible(page,'.notes-panel');
      await noOverflow(page);
      await chooseScene(page,'analytics');
      await page.locator('#date-range').selectOption('7');
      await page.locator('[data-view="table"]').click();
      assert.equal(await page.locator('tbody tr').count(),7);
      await noOverflow(page);
    } finally { await context.close(); }
  });
  await test('inbox: search selects matching thread and clearing restores the list', async () => {
    const {context,page}=await session();
    try {
      await open(page,demoURL('inbox'));
      await page.locator('#inbox-search').fill('Leo');
      assert.equal(await page.locator('[data-ticket]').count(),1);
      await textIncludes(page,'.thread-person','Leo Martin');
      assert.equal(await page.locator('[data-ticket="1041"]').getAttribute('aria-pressed'),'true');
      await page.locator('#inbox-search').fill('nothing-matches-xyz');
      assert.equal(await page.locator('#reply-text').count(),0);
      await textIncludes(page,'#thread','No conversation selected');
      await page.locator('#inbox-search').fill('');
      assert.equal(await page.locator('[data-ticket]').count(),12);
      await visible(page,'#reply-text');
      assert.equal(await page.locator('.inbox-filters').isVisible(),false);
      await chooseMode(page,'before');
      await visible(page,'.inbox-filters');
    } finally {await context.close();}
  });
  await test('archive: archived conversations are read-only; restore retains waiting status',async()=>{
    const {context,page}=await session();
    try {
      await open(page,demoURL('inbox'));
      await page.locator('[data-ticket="1040"]').click();
      await textIncludes(page,'.thread .tag','Waiting');
      await page.locator('#archive-ticket').click();
      await page.locator('#inbox-filter').selectOption('archived');
      await textIncludes(page,'.thread .tag','Archived');
      assert.equal(await page.locator('#reply-text').count(),0);
      await page.reload({waitUntil:'load'});
      await page.locator('#inbox-filter').selectOption('archived');
      await page.locator('#archive-ticket').click();
      assert.equal(await page.locator('[data-ticket]').count(),0);
      await page.locator('#inbox-filter').selectOption('waiting');
      await page.locator('[data-ticket="1040"]').click();
      await textIncludes(page,'.thread .tag','Waiting');
    }finally{await context.close();}
  });
  await test('inbox: reply in Needs reply filter preserves filter and selects a valid record',async()=>{
    const {context,page}=await session();
    try{
      await open(page,demoURL('inbox'));
      await page.locator('#inbox-filter').selectOption('open');
      await page.locator('#reply-text').fill('Resolved with a keyboard shortcut.');
      await page.locator('#reply-text').evaluate(el=>el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',ctrlKey:true,isComposing:true,bubbles:true,cancelable:true})));
      assert.equal(await page.locator('.sent-message').count(),0);
      await page.locator('#reply-text').press('Control+Enter');
      await textIncludes(page,'#toast','Reply sent');
      assert.equal(await page.locator('#inbox-filter').inputValue(),'open');
      assert.equal(await page.locator('[data-ticket="1042"]').count(),0);
      await textIncludes(page,'.thread-person','Leo Martin');
      await page.locator('#inbox-filter').selectOption('waiting');
      await page.locator('[data-ticket="1042"]').click();
      await textIncludes(page,'.sent-message','Resolved with a keyboard shortcut.');
    }finally{await context.close();}
  });
  await test('editor: keyboard undo restores saved state and narrow outline stays available',async()=>{
    const {context,page}=await session({width:390,height:844},false,true);
    try{
      await open(page,demoURL('editor'));
      assert.equal(await page.locator('#save-note').isVisible(),false);
      await page.locator('[data-note="1"]').click();
      const original=await page.locator('#note-body').inputValue();
      await page.locator('#note-body').fill(original+'\nAccidental edit');
      await page.locator('#note-body').press('Control+z');
      assert.equal(await page.locator('#note-body').inputValue(),original);
      await textIncludes(page,'#save-state','Saved');
      await page.getByLabel('Document actions', {exact:true}).click();
      await page.locator('.outline-menu summary').click();
      await page.locator('.outline-menu-items button').filter({hasText:'Ready to ship'}).click();
      assert.equal(await page.locator('.outline-menu').getAttribute('open'),null);
      assert.equal(await page.locator('.notes-data-menu').getAttribute('open'),null);
      assert.ok(await page.locator('#note-body').evaluate(el=>el.selectionStart)>0);
      await page.locator('#note-title').fill('Renamed through the keyboard');
      await page.locator('#note-title').press('Control+s');
      await textIncludes(page,'#save-state','Saved');
      await page.reload({waitUntil:'load'});
      await page.locator('[data-note="1"]').click();
      assert.equal(await page.locator('#note-title').inputValue(),'Renamed through the keyboard');
    }finally{await context.close();}
  });
  await test('landing: mobile copy install, scene switching, reset and layout',async()=>{
    const {context,page}=await session({width:390,height:844},false,true);
    try{
      await context.grantPermissions(['clipboard-read','clipboard-write']);
      await page.goto(baseURL,{waitUntil:'load'});
      const install=page.locator('#install-command');
      assert.ok((await install.boundingBox()).y<844,'Install command should be above the mobile fold');
      const headerCopy=page.getByRole('button',{name:'Copy install command',exact:true});
      const footerCopy=page.getByRole('button',{name:'Copy installation command',exact:true});
      const headerBox=await headerCopy.boundingBox();
      assert.ok(headerBox.y>=0&&headerBox.y+headerBox.height<=844&&headerBox.height>=44,'Header installation action is completely reachable');
      for(const copy of [headerCopy,footerCopy]){
        await copy.click();
        await textIncludes(page,'#copy-status','Copied');
        assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'npx skills add "susuky/productive-ui#skill" --skill productive-ui');
      }
      const frame=page.frameLocator('#demo-frame');
      await chooseScene(page,'editor');
      await page.waitForFunction(()=>document.querySelector('[data-scene="editor"]').getAttribute('aria-pressed')==='true');
      assert.match(await page.locator('#open-demo').getAttribute('href'),/scene=editor/);
      await frame.locator('[data-note="1"]').click();
      await frame.locator('#note-body').fill('Reset this test note.');
      await page.locator('#reset-preview').click();
      await frame.locator('[data-note="1"]').click();
      assert.notEqual(await frame.locator('#note-body').inputValue(),'Reset this test note.');
      await noOverflow(page);
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await chooseScene(page,'inbox');
      await headerCopy.waitFor({state:'visible'});
      await page.waitForFunction(()=>document.querySelector('.header-install').textContent==='Install'&&document.querySelector('button[aria-label="Copy installation command"]').textContent==='Copy');
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await page.screenshot({path:resolve(docs,'assets','site-mobile.png'),fullPage:false});
    }finally{await context.close();}
  });
  await test('portable meter: partially clipped and hidden rows are excluded',async()=>{
    const {context,page}=await session({width:800,height:600});
    try{
      await page.setContent('<style>body{margin:0}.clip{width:400px;height:130px;overflow:auto}.work{width:400px;height:240px}.row{height:60px;font-size:16px}</style><div class="clip"><div class="work"><div class="row">One</div><div class="row">Two</div><div class="row">Partial</div><div class="row" style="display:none">Hidden</div></div></div>');
      const m=await page.evaluate(measureWorkspace,{workspace:'.work',records:'.row',text:'.row'});
      assert.equal(m.workspace.visibleHeight,130);assert.equal(m.records.total,4);assert.equal(m.records.fullyVisible,2);
      assert.equal(m.primaryText.fontSizePx,16);assert.equal(m.pageOverflowPx,0);
    }finally{await context.close();}
  });
  await test('responsive: 320, 390-short, 768, 1024 and 1440 px workspaces',async()=>{
    for(const [width,height] of [[320,568],[390,480],[768,768],[1024,600],[1440,900]]){
      const {context,page}=await session({width,height},false,width<=760);
      try{
        for(const scene of ['inbox','editor','analytics']){
          await open(page,demoURL(scene,'after',true));
          if(width<=760&&scene==='inbox')await page.locator('[data-ticket]').first().click();
          if(width<=760&&scene==='editor')await page.locator('[data-note]').first().click();
          await noOverflow(page);
          const target=scene==='inbox'?'#send-reply':scene==='editor'?'#save-note':'#date-range';
          await visible(page,target);
          const box=await page.locator(target).boundingBox();
          assert.ok(box.y>=0&&box.y+box.height<=height+1,scene+' action clipped at '+width+'×'+height+' '+JSON.stringify(box));
        }
      }finally{await context.close();}
    }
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
