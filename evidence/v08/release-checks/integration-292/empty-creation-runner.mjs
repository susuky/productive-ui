import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, extname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { measureWorkspace } from '../skills/productive-ui/scripts/measure-workspace.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docs = resolve(process.env.DEMO_DOCS_ROOT || resolve(root, 'docs'));
const output = resolve(process.env.VERIFY_OUTPUT_DIR || docs);
const initializedPages = new WeakSet(), storageFailurePages = new WeakSet();
const fixturePath = resolve(root, 'scripts/fixtures/stillwork-workspace.json');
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
await mkdir(resolve(output, 'assets'), {recursive:true});

const consoleErrors = [];
const checks = [];
const measurements = {
  generatedAt: new Date().toISOString(),
  environment: {browser:'', channel, deviceScaleFactor:1, reducedMotion:'reduce'},
  method: {
    dataset:'Explicit native workspace backup imported through the product file chooser in each fresh context; separate tests cover the empty first launch.',
    desktop:'1440 × 900 CSS pixels, embed=1, initial selection, initial scroll, no edits.',
    mobile:'390 × 844 CSS pixels, touch context, embed=1; first item opened in inbox and editor.',
    workspace:'Bounding box of [data-workspace], with visible height clipped to viewport and scrolling/hidden ancestors.',
    records:'Fully visible [data-record] rows only, clipped independently on each axis by viewport and scrolling/hidden ancestors. Initial scroll position.',
    editor:'Rendered visible formatted document or Markdown source height; the initial document content is identical; each rendered font size is recorded separately.',
    scope:'Rendered geometry and completed local workspace interactions, native downloads, loading and storage failures.'
  },
  desktop:{},
  mobile:{},
  checks,
  consoleErrors
};
let browser;

function demoURL(scene, mode = 'after', embed = false) {
  return new URL('demo/?scene=' + scene + '&mode=' + mode + '&compare=1' + (embed ? '&embed=1' : ''), baseURL).href;
}
async function session(viewport = {width:1440,height:900}, storageFailure = false, touch = false) {
  const context = await browser.newContext({viewport,deviceScaleFactor:1,reducedMotion:'reduce',isMobile:touch,hasTouch:touch,acceptDownloads:true});
  const page = await context.newPage();
  if(storageFailure)storageFailurePages.add(page);
  page.setDefaultTimeout(8000);
  page.on('pageerror', error => consoleErrors.push({url:page.url(),type:'pageerror',message:error.message}));
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push({url:page.url(),type:'console',source:message.location().url,message:message.text()}); });
  return {context,page};
}
async function open(page, url) {
  if(!initializedPages.has(page)){
    await page.goto(demoURL('inbox'),{waitUntil:'load'});
    await importFixture(page,page);initializedPages.add(page);
  }
  await page.goto(url,{waitUntil:'load'});
  await page.locator('.app-shell').waitFor({state:'visible'});
  await page.evaluate(async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame);});
  if(storageFailurePages.has(page))await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('Storage disabled for this isolated test','QuotaExceededError');};});
}
async function importForEmbeddedPage(page){
  const source=await page.context().newPage();
  source.on('pageerror',error=>consoleErrors.push({url:source.url(),type:'pageerror',message:error.message}));
  try{await source.goto(demoURL('inbox'),{waitUntil:'load'});await importFixture(source,source);}
  finally{await source.close();}
  await page.reload({waitUntil:'load'});
}
async function importFixture(target, ownerPage){
  await target.locator('.app-shell').waitFor({state:'visible'});
  await target.locator('.demo-options>summary').click();
  const chooser=ownerPage.waitForEvent('filechooser');
  await target.locator('#import-workspace').click();
  await(await chooser).setFiles(fixturePath);
  await target.locator('#confirm-notes-import').click();
  await target.locator('#notes-import-dialog').waitFor({state:'hidden'});
}
async function chooseScene(page, scene) {
  const selector = '[data-scene="' + scene + '"]:visible';
  if (!(await page.locator(selector).count())) {
    if (await page.locator('#back-notes').isVisible()) await page.locator('#back-notes').click();
    await page.locator('.scene-picker > summary').click();
  }
  await page.locator(selector).click();
}
async function openTransfer(page) {
  const transfer=page.getByLabel('Transfer',{exact:true});
  if(!(await transfer.isVisible()) && await page.locator('#back-notes').isVisible())await page.locator('#back-notes').click();
  await transfer.click();
}
async function chooseMode(page, mode) {
  const control = page.locator('[data-mode="' + mode + '"]');
  if (!(await control.isVisible())) {
    await openTransfer(page);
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
async function showDocuments(target) {
  if (!(await target.locator('.notes-panel').isVisible())) {
    if (await target.locator('#documents-toggle').isVisible()) await target.locator('#documents-toggle').click();
    else await target.locator('#back-notes').click();
  }
  await visible(target,'.notes-panel');
}
async function selectDocument(target, id) {
  const note=target.locator('[data-note="'+id+'"]');
  if (!(await note.isVisible())) await showDocuments(target);
  await note.click();
}
async function openOutline(target) {
  const summary=target.locator('.outline-menu summary');
  if (!(await summary.isVisible())) await target.getByLabel('Document actions',{exact:true}).click();
  await summary.click();
}
async function editSavedDocument(target) {
  if (!(await target.locator('#note-body').isVisible())) {
    await visible(target, '#document-preview');
    assert.equal(await target.locator('#document-preview').getAttribute('contenteditable'), 'true');
    assert.equal(await target.locator('#preview-note').textContent(), 'Markdown source');
    await togglePreview(target);
  }
  await visible(target, '#note-body');
  assert.equal(await target.locator('#note-title').getAttribute('readonly'), null);
}
async function fillDocumentSource(target, value) {
  await editSavedDocument(target);
  await target.locator('#note-body').fill(value);
}
async function conversationAction(page, selector) {
  const control = page.locator(selector);
  if (!(await control.isVisible())) {
    await page.getByLabel('Conversation actions', {exact:true}).click();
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
  const primary = await page.locator('#document-preview').isVisible() ? '#document-preview' :
    await page.locator('#note-body').isVisible() ? '#note-body' :
    await page.locator('.message').count() ? '.message' : 'td';
  const m = await page.evaluate(measureWorkspace, {workspace:'[data-workspace]',records:'[data-record]',text:primary});
  const editor = ['#note-body','#document-preview'].includes(primary) ? m.primaryText.bounds : null;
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
  await writeFile(resolve(output,'measurements.json'), JSON.stringify(measurements,null,2)+'\n');
}
async function test(name, task) {
  if(!['documents: empty entry, subsequent creation and native reload','no application console errors'].includes(name))return;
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


  await test('loading: workspace announces opening and replaces it with usable controls',async()=>{
    const {context,page}=await session();
    let release;const ready=new Promise(resolve=>release=resolve);
    try{
      await page.route('**/demo.js?*',async route=>{await ready;await route.continue();});
      await page.goto(demoURL('inbox'),{waitUntil:'commit'});
      await page.locator('.workspace-loading').waitFor({state:'visible'});
      assert.equal(await page.locator('.workspace-loading').textContent(),'Opening workspace…');
      release();await page.locator('.app-shell').waitFor({state:'visible'});
      assert.equal(await page.locator('.workspace-loading').count(),0);await visible(page,'#inbox-start-form [name=name]');
    }finally{release();await context.close();}
  });
  await test('empty first launch: native original fields, reply file, backup and fresh restore',async()=>{
    const {context,page}=await session();
    const original='  閱讀日 / Reading day / 読書会\nCafé Léa — keep the spaces.  \n\n';
    const subject='週日・Reading day',name='Léa Martin';
    let second;
    try{
      await page.goto(demoURL('inbox'),{waitUntil:'load'});await visible(page,'.app-shell');
      assert.equal(await page.locator('[data-ticket]').count(),0);
      await visible(page,'#inbox-start-form [name=name]');
      for(const [key,value] of Object.entries({name,email:'lea@example.test',subject,body:original}))await page.locator('#inbox-start-form [name='+key+']').fill(value);
      await page.locator('#inbox-start-form').getByRole('button',{name:'Save conversation',exact:true}).click();
      await conversationAction(page, '#edit-conversation');
      assert.equal(await page.locator('#conversation-form [name=body]').inputValue(),original);
      await page.getByRole('button',{name:'Cancel',exact:true}).click();
      await page.locator('#reply-text').fill(original);await page.locator('#send-reply').click();
      const replyEvent=page.waitForEvent('download');await page.getByRole('button',{name:'Download reply 1',exact:true}).click();
      const replyFile=await readDownload(await replyEvent);
      assert.equal(replyFile,`To: ${name} <lea@example.test>\nSubject: ${subject}\nConversation: #1\n\n${original}`);
      await page.locator('.demo-options>summary').click();const backupEvent=page.waitForEvent('download');await page.locator('#export-workspace').click();
      const backup=await backupEvent,payload=JSON.parse(await readDownload(backup)),file=resolve(output,'assets','workspace-native.json');await backup.saveAs(file);
      assert.equal(payload.workspace.tickets.length,1);assert.equal(payload.workspace.tickets[0].body,original);assert.equal(payload.workspace.tickets[0].replies[0],original);
      second=await session();await second.page.goto(demoURL('inbox'),{waitUntil:'load'});await visible(second.page,'.app-shell');
      assert.equal(await second.page.locator('[data-ticket]').count(),0);
      await second.page.locator('.demo-options>summary').click();const chooser=second.page.waitForEvent('filechooser');await second.page.locator('#import-workspace').click();await(await chooser).setFiles(file);await second.page.locator('#confirm-notes-import').click();
      await second.page.reload({waitUntil:'load'});await visible(second.page,'[data-ticket]');
      await second.page.locator('.demo-options>summary').click();const roundtripEvent=second.page.waitForEvent('download');await second.page.locator('#export-workspace').click();
      assert.deepEqual(JSON.parse(await readDownload(await roundtripEvent)).workspace,payload.workspace);
    }finally{if(second)await second.context.close();await context.close();}
  });

  await test('documents: empty entry, subsequent creation and native reload',async()=>{
    const original={title:'First document / 初次記錄 / 最初の記録',body:'  港邊 field_2026-12-12_notes\n\nCafé Léa — 62.5 kg / 1.75 L.\n\nこの空白段落も、そのまま保存する。  \n'};
    for(const [width,height,embed] of [[1440,900,false],[390,844,false],[320,844,false],[390,844,true],[320,844,true]]){
      const control='#empty-new-note',caseName=width+(embed?'-embed':'');
      const {context,page}=await session({width,height},false,width<=760);
      try{
        await page.goto(new URL('demo/?scene=editor&mode=after'+(embed?'&embed=1':''),baseURL).href,{waitUntil:'load'});
        await visible(page,'.app-shell');assert.equal(await page.locator('[data-note]').count(),0);
        await visible(page,'.demo-options>summary');
        const transfer=await page.locator('.demo-options>summary').boundingBox();
        assert(transfer.width>=44&&transfer.height>=44,'Empty documents retain a 44px Transfer control');
        assert(transfer.x>=0&&transfer.x+transfer.width<=width+1,'Empty documents Transfer stays within the viewport');
        await page.locator(control).click();await editSavedDocument(page);
        await page.locator('#note-title').fill(original.title);await fillDocumentSource(page,original.body);await page.locator('#save-note').click();
        await openTransfer(page);
        const firstEvent=page.waitForEvent('download');await page.locator('#export-notes').click();
        const firstDownload=await firstEvent,first=JSON.parse(await readDownload(firstDownload));
        await firstDownload.saveAs(resolve(output,'assets','first-document-'+caseName+'-'+control.slice(1)+'.json'));
        assert.equal(first.notes.length,1);assert.equal(first.notes[0].title,original.title);assert.equal(first.notes[0].body,original.body);
        await page.reload({waitUntil:'load'});await visible(page,'.app-shell');
        if(!(await page.locator('#note-title').isVisible()))await page.locator('[data-note]').first().click();
        assert.equal(await page.locator('#note-title').inputValue(),original.title);assert.equal(await page.locator('#note-body').inputValue(),original.body);
        await openTransfer(page);
        const secondEvent=page.waitForEvent('download');await page.locator('#export-notes').click();
        const secondDownload=await secondEvent,second=JSON.parse(await readDownload(secondDownload));
        await secondDownload.saveAs(resolve(output,'assets','first-document-'+caseName+'-'+control.slice(1)+'-reopened.json'));
        assert.deepEqual(second.notes,first.notes);await noOverflow(page);
        if(await page.locator('#back-notes').isVisible())await page.locator('#back-notes').click();
        await page.locator('#new-note').click();await editSavedDocument(page);
        const next={title:'Second document / Continuation',body:original.body+'\nA separate saved record.'};
        await page.locator('#note-title').fill(next.title);await fillDocumentSource(page,next.body);await page.locator('#save-note').click();
        await page.reload({waitUntil:'load'});await visible(page,'#document-preview');
        assert.equal(await page.locator('#note-title').inputValue(),next.title);assert.equal(await page.locator('#note-body').inputValue(),next.body);
        await openTransfer(page);
        const nextEvent=page.waitForEvent('download');await page.locator('#export-notes').click();
        const nextDownload=await nextEvent,nextPayload=JSON.parse(await readDownload(nextDownload));
        await nextDownload.saveAs(resolve(output,'assets','two-documents-'+caseName+'.json'));
        assert.equal(nextPayload.notes.length,2);
        assert.deepEqual(nextPayload.notes.find(n=>n.id===first.notes[0].id),first.notes[0]);
        const added=nextPayload.notes.find(n=>n.id!==first.notes[0].id);
        assert.equal(added.title,next.title);assert.equal(added.body,next.body);await noOverflow(page);
      }finally{await context.close();}
    }
  });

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
          await page.screenshot({path:resolve(output,'assets',scene+'-'+mode+'.png'),fullPage:false});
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
        await page.screenshot({path:resolve(output,'assets',scene+'-mobile.png'),fullPage:false});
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
      await frame.locator('.app-shell').waitFor({state:'visible'});
      assert.equal(await frame.locator('[data-ticket]').count(),0);
      await importForEmbeddedPage(page);
      await chooseScene(page,'editor');
      await editSavedDocument(frame);
      const unsaved = 'An unsaved draft must survive a layout comparison.';
      await fillDocumentSource(frame,unsaved);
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
      await page.screenshot({path:resolve(output,'assets','site.png'),fullPage:true});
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
      await conversationAction(page, '#archive-ticket');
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
  await test('editor: default formatted editing saves complete text through native input and reload', async () => {
    for(const [width,height] of [[1440,900],[390,844]]) {
      const {context,page}=await session({width,height},false,width<=760);
      try {
        await open(page,demoURL('editor'));
        if(width<=760)await selectDocument(page,'1');
        await visible(page,'#document-preview');
        assert.equal(await page.locator('#note-body').isVisible(),false);
        assert.equal(await page.locator('#document-preview').getAttribute('contenteditable'),'true');
        const original=await page.locator('#note-body').inputValue();
        const addition='A native formatted edit / 港邊記錄 / Café Léa.';
        await page.locator('#document-preview').focus();
        await page.keyboard.press('Control+End');
        await page.keyboard.press('Enter');
        await page.keyboard.insertText(addition);
        await textIncludes(page,'#save-state','Unsaved changes');
        const revised=await page.locator('#note-body').inputValue();
        assert.ok(revised.includes(original.trimEnd()),'Existing Markdown blocks remain intact');
        assert.ok(revised.includes(addition));
        await page.keyboard.press('Control+s');
        await textIncludes(page,'#save-state','Saved');
        await page.reload({waitUntil:'load'});
        await visible(page,'#document-preview');
        assert.equal(await page.locator('#note-body').inputValue(),revised);
        assert.ok((await page.locator('#document-preview').innerText()).includes(addition));
        assert.equal(await page.locator('#preview-note').textContent(),'Markdown source');
        await noOverflow(page);
      } finally { await context.close(); }
    }
  });
  await test('editor: save → reload → undo → new note → save → reload', async () => {
    const {context,page} = await session();
    try {
      await open(page,demoURL('editor'));
      const content = '# Verified note\n\nKeep the useful content visible.';
      await fillDocumentSource(page,content);
      await textIncludes(page,'#save-state','Unsaved changes');
      await page.locator('#save-note').click();
      await textIncludes(page,'#save-state','Saved');
      await page.reload({waitUntil:'load'});
      assert.equal(await page.locator('#note-body').inputValue(),content);
      await fillDocumentSource(page,content+'\nAn accidental edit.');
      await page.locator('#undo-edit').click();
      assert.equal(await page.locator('#note-body').inputValue(),content);
      await page.locator('#new-note').click();
      await page.locator('#note-title').fill('A new saved note');
      await fillDocumentSource(page,'A fresh document with readable content.');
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
      await fillDocumentSource(page,'Draft A has not been saved.');
      await selectDocument(page,'2');
      await editSavedDocument(page);
      await fillDocumentSource(page,'Document B has been saved explicitly.');
      await page.locator('#save-note').click();
      await selectDocument(page,'1');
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
      await selectDocument(page,'2');
      assert.equal(await page.locator('#note-body').inputValue(),'Document B has been saved explicitly.');
      await chooseScene(page,'inbox');
      assert.equal(await page.locator('#reply-text').inputValue(),'An independent inbox draft.');
    } finally { await context.close(); }
  });
  await test('storage failure: editor remains unsaved and reply draft survives', async () => {
    const {context,page} = await session({width:1440,height:900},true);
    try {
      await open(page,demoURL('editor'));
      await fillDocumentSource(page,'Keep this draft when storage fails.');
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
      await conversationAction(page, '#archive-ticket');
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
      await visible(page,'#document-preview');
      assert.equal(await page.locator('#document-preview h1').first().textContent(),'The goal');
      assert.equal(await page.locator('#note-body').inputValue(),original);
      await togglePreview(page);
      const revised=original+'\n\n# A deliberate edit\nA **clear** preview keeps the source intact.\n- Camera\n- Notebook\n## Next step\nKeep the handoff readable.';
      await fillDocumentSource(page,revised);
      await togglePreview(page);
      assert.equal(await page.locator('#document-preview strong').textContent(),'clear');
      assert.equal(await page.locator('#document-preview h1').filter({hasText:'A deliberate edit'}).textContent(),'A deliberate edit');
      assert.equal(await page.locator('#document-preview p').filter({hasText:'A clear preview'}).textContent(),'A clear preview keeps the source intact.');
      assert.deepEqual(await page.locator('#document-preview ul').last().locator('li').allTextContents(),['Camera','Notebook']);
      assert.equal(await page.locator('#document-preview h2').last().textContent(),'Next step');
      await openOutline(page);
      await page.locator('.outline-menu-items').getByRole('button',{name:'A deliberate edit',exact:true}).click();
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
        await selectDocument(page,'1');
        await editSavedDocument(page);
        const title='Research notes for the next product planning session';
        await page.locator('#note-title').fill(title);
        const box=await page.locator('#note-title').evaluate(e=>({height:e.clientHeight,scroll:e.scrollHeight,lineHeight:parseFloat(getComputedStyle(e).lineHeight)}));
        assert.ok(box.height>=2*box.lineHeight-1 && box.scroll<=box.height+1,'Long title wraps to at least two complete lines without clipped text: '+JSON.stringify(box));
        await page.getByLabel('Document actions', {exact:true}).click();
        const outline=await page.locator('.outline-menu summary').boundingBox();
        assert.ok(outline.x>=0 && outline.x+outline.width<=320 && outline.width>=44);
        await page.getByLabel('Document actions', {exact:true}).click();
        await page.locator('#save-note').click();
        await page.reload();
        await visible(page,'#note-title');
        assert.equal(await page.locator('[data-note="1"]').isVisible(),false,'Reload retains the open phone document');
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
        if(scene==='editor')await editSavedDocument(page);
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


  await test('analytics: actual saved work drives 7/14/30 days, summaries, zero days and native CSV', async () => {
    const {context,page}=await session();
    try{
      await open(page,demoURL('inbox'));
      await page.locator('#reply-text').fill('A saved reply.\n');await page.locator('#send-reply').click();
      await conversationAction(page, '#archive-ticket');await page.locator('#toast button').click();
      await page.locator('#new-conversation').click();
      for(const [name,value] of Object.entries({name:'Léa Martin',email:'lea@example.test',subject:'Reading day',body:'原始訊息 / Original message\n'}))await page.locator('#conversation-form [name='+name+']').fill(value);
      await page.getByRole('button',{name:'Save conversation',exact:true}).click();
      await chooseScene(page,'editor');
      await fillDocumentSource(page,'# Actual work\nSaved during this verification.\n');await page.locator('#save-note').click();
      await chooseScene(page,'analytics');
      const today=new Date().toISOString().slice(0,10);
      for(const range of [7,14,30]){
        await page.locator('#date-range').selectOption(String(range));
        const rows=await page.locator('tbody tr').evaluateAll(es=>es.map(e=>[...e.querySelectorAll('th[scope="row"], td')].map(td=>td.textContent.trim())));
        assert.equal(rows.length,range);assert.deepEqual(rows[0],[today,'1','1','1','2','5']);
        assert.deepEqual(await page.getByRole('rowheader').allTextContents(),rows.map(row=>row[0]));
        assert.ok(rows.slice(1).every(row=>row.slice(1).every(value=>value==='0')));
        const oldest=new Date(Date.parse(today+'T00:00:00Z')-(range-1)*86400000).toISOString().slice(0,10);
        assert.equal(rows.at(-1)[0],oldest);
        assert.deepEqual(await page.locator('.metric-value').allTextContents(),['1','1','1']);
        const plot=await page.locator('.chart-area svg').evaluate(svg=>({
          lines:[...svg.querySelectorAll('line')].map(e=>Number(e.getAttribute('y1'))),
          ticks:[...svg.querySelectorAll('text')].map(e=>Number(e.textContent)).filter(Number.isFinite),
          bars:[...svg.querySelectorAll('.chart-bar')].map(e=>({date:e.dataset.date,total:Number(e.dataset.total),y:Number(e.getAttribute('y')),height:Number(e.getAttribute('height')),title:e.textContent}))
        }));
        assert.equal(plot.bars.length,range);const zero=Math.max(...plot.lines),top=Math.min(...plot.lines),max=Math.max(...plot.ticks);
        for(const bar of plot.bars){const row=rows.find(r=>r[0]===bar.date);assert.equal(bar.total,Number(row[5]));assert.ok(Math.abs(bar.y+bar.height-zero)<.01);assert.ok(Math.abs(bar.height-bar.total*(zero-top)/max)<.01);assert.ok(bar.title.includes(bar.total+' saved changes'));}
        const event=page.waitForEvent('download');await page.getByRole('button',{name:'Export CSV',exact:true}).click();const download=await event;
        assert.equal(download.suggestedFilename(),'stillwork-activity-'+range+'-days.csv');
        const lines=(await readDownload(download)).trim().split('\n');
        assert.equal(lines.length,range+1);assert.equal(lines[0],'date,conversations_created,replies_saved,documents_saved,other_changes,total_changes');
        for(const row of rows)assert.ok(lines.includes(row.join(',')));
        await page.locator('[data-view="table"]').click();assert.equal(await page.locator('.chart-card').isVisible(),false);
        assert.equal(await page.locator('tbody tr').count(),range);
        await page.locator('[data-view="chart"]').click();await visible(page,'.chart-card');await noOverflow(page);
      }
    }finally{await context.close();}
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
      await selectDocument(page,'1');
      await editSavedDocument(page);
      await visible(page,'#note-body');
      await fillDocumentSource(page,'Saved from the mobile editor.');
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
      await textIncludes(page,'.conversation-contact strong','Leo Martin');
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
      await conversationAction(page, '#archive-ticket');
      await page.locator('#inbox-filter').selectOption('archived');
      await textIncludes(page,'.thread .tag','Archived');
      assert.equal(await page.locator('#reply-text').count(),0);
      await page.reload({waitUntil:'load'});
      await page.locator('#inbox-filter').selectOption('archived');
      await conversationAction(page, '#archive-ticket');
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
      await textIncludes(page,'#toast','Reply saved');
      assert.equal(await page.locator('#inbox-filter').inputValue(),'open');
      assert.equal(await page.locator('[data-ticket="1042"]').count(),0);
      await textIncludes(page,'.conversation-contact strong','Leo Martin');
      await page.locator('#inbox-filter').selectOption('waiting');
      await page.locator('[data-ticket="1042"]').click();
      await textIncludes(page,'.sent-message','Resolved with a keyboard shortcut.');
    }finally{await context.close();}
  });
  await test('editor: keyboard undo/redo restores complete text and narrow outline stays available',async()=>{
    const {context,page}=await session({width:390,height:844},false,true);
    try{
      await open(page,demoURL('editor'));
      assert.equal(await page.locator('#save-note').isVisible(),false);
      await selectDocument(page,'1');
      await editSavedDocument(page);
      const original=await page.locator('#note-body').inputValue();
      await fillDocumentSource(page,original+'\nAccidental edit');
      await page.locator('#note-body').press('Control+z');
      assert.equal(await page.locator('#note-body').inputValue(),original);
      await page.locator('#note-body').press('Control+Shift+z');
      assert.equal(await page.locator('#note-body').inputValue(),original+'\nAccidental edit');
      await page.locator('#note-body').press('Control+z');
      await page.locator('#note-body').press('Control+y');
      assert.equal(await page.locator('#note-body').inputValue(),original+'\nAccidental edit');
      await page.locator('#note-body').press('Control+z');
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
      await visible(page,'#note-title');
      assert.equal(await page.locator('[data-note="1"]').isVisible(),false,'Reload retains the open phone document');
      assert.equal(await page.locator('#note-title').inputValue(),'Renamed through the keyboard');
    }finally{await context.close();}
  });
  await test('landing: mobile copy install, scene switching, example cleanup and layout',async()=>{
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
      await importForEmbeddedPage(page);
      await chooseScene(page,'editor');
      await page.waitForFunction(()=>document.querySelector('[data-scene="editor"]').getAttribute('aria-pressed')==='true');
      assert.match(await page.locator('#open-demo').getAttribute('href'),/scene=editor/);
      await selectDocument(frame,'1');
      await editSavedDocument(frame);
      await fillDocumentSource(frame,'Keep this original test draft.');
      await showDocuments(frame);
      const workspace=await context.newPage();
      await workspace.goto(new URL(await page.locator('#open-demo').getAttribute('href'),baseURL).href,{waitUntil:'load'});
      await workspace.locator('.app-shell').waitFor();
      await openTransfer(workspace);
      await workspace.locator('#reset-data').click();
      assert.equal(await workspace.locator('[data-note]').count(),1);
      await selectDocument(workspace,'1');
      assert.equal(await workspace.locator('#note-body').inputValue(),'Keep this original test draft.');
      await workspace.locator('#toast button').click();
      await showDocuments(workspace);
      assert.equal(await workspace.locator('[data-note]').count(),6);
      await workspace.close();
      await noOverflow(page);
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await chooseScene(page,'inbox');
      await headerCopy.waitFor({state:'visible'});
      await page.waitForFunction(()=>document.querySelector('.header-install').textContent==='Install'&&document.querySelector('button[aria-label="Copy installation command"]').textContent==='Copy');
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await page.screenshot({path:resolve(output,'assets','site-mobile.png'),fullPage:false});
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
          if(width<=760&&scene==='editor'){
            const transfer=page.getByLabel('Transfer',{exact:true});await transfer.waitFor({state:'visible'});
            const entry=await transfer.boundingBox();assert.ok(entry.width>=44&&entry.height>=44&&entry.x>=0&&entry.x+entry.width<=width,'Document-list Transfer stays visible in the existing work row');
            await page.locator('[data-note]').first().click();
          }
          await noOverflow(page);
          if(scene==='inbox'){
            const jump=page.locator('#jump-reply');await visible(page,'#jump-reply');
            const entry=await jump.boundingBox();
            assert.ok(entry.y>=0&&entry.y+entry.height<=height+1,'Reply entry clipped at '+width+'×'+height+' '+JSON.stringify(entry));
            await jump.click();await page.locator('#reply-text').fill('A reply reached through the visible Reply action.');
          }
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
