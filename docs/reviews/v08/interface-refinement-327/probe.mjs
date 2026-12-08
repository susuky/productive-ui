import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, extname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { measureWorkspace } from '/home/nvidia/ping/productive-ui/skills/productive-ui/scripts/measure-workspace.mjs';

const root = '/home/nvidia/ping/productive-ui';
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

const observations={phase:process.env.PROBE_PHASE,startedAt:new Date().toISOString(),outline:[],inbox:[]};
async function recordOutline(page,width,height){
 const information=await page.evaluate(()=>{
  const el=document.querySelector('.outline-menu summary'),r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
  const ancestors=[];for(let a=el;a;a=a.parentElement){const s=getComputedStyle(a);const z=a.getBoundingClientRect();ancestors.push({tag:a.tagName,id:a.id,className:a.className,position:s.position,zIndex:s.zIndex,transform:s.transform,contain:s.contain,isolation:s.isolation,rect:{x:z.x,y:z.y,width:z.width,height:z.height}});}
  return {target:{x:r.x,y:r.y,width:r.width,height:r.height},hitStack:document.elementsFromPoint(x,y).slice(0,12).map(n=>({tag:n.tagName,id:n.id,className:n.className,text:n.innerText?.slice(0,120)})),ancestors,viewport:{width:innerWidth,height:innerHeight,client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}};
 });
 await page.screenshot({path:resolve(output,'outline-'+width+'x'+height+'.png'),fullPage:false});
 return information;
}
try{
 browser=await chromium.launch({channel,headless:true,args:['--disable-dev-shm-usage']});
 observations.browser=browser.version();
 for(const [width,height] of [[390,844],[320,568],[390,480]]){
  const {context,page}=await session({width,height},false,true);
  try{
   await open(page,demoURL('editor'));await selectDocument(page,'1');await editSavedDocument(page);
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
   await page.getByLabel('Document actions',{exact:true}).click();
   const result={width,height,...await recordOutline(page,width,height)};
   try{
    await page.locator('.outline-menu summary').click({timeout:1500});
    await page.locator('.outline-menu-items button').filter({hasText:'Ready to ship'}).click({timeout:1500});
    result.operated=true;result.selectionStart=await page.locator('#note-body').evaluate(el=>el.selectionStart);
    result.originalTextPreserved=await page.locator('#note-body').inputValue()===original;
   }catch(error){result.operated=false;result.error=String(error);}
   observations.outline.push(result);
  }finally{await context.close();}
 }
 for(const [width,height] of [[320,568],[390,480],[768,768],[1024,600],[1440,900]]){
  const {context,page}=await session({width,height},false,width<=760);
  try{
   await open(page,demoURL('inbox','after',true));
   const before={replyVisible:await page.locator('#jump-reply').isVisible(),firstTicketVisible:await page.locator('[data-ticket]').first().isVisible()};
   await page.screenshot({path:resolve(output,'inbox-initial-'+width+'.png'),fullPage:false});
   if(!before.replyVisible)await page.locator('[data-ticket]').first().click();
   await page.locator('#jump-reply').waitFor({state:'visible'});await page.locator('#jump-reply').click();await page.locator('#reply-text').fill('A reply reached through the visible Reply action.');
   const after={replyVisible:await page.locator('#jump-reply').isVisible(),send:await page.locator('#send-reply').boundingBox(),text:await page.locator('#reply-text').inputValue()};
   await page.screenshot({path:resolve(output,'inbox-reply-'+width+'.png'),fullPage:false});
   observations.inbox.push({width,height,before,after});
  }finally{await context.close();}
 }
}catch(error){observations.fatal=String(error.stack||error);process.exitCode=1;}
finally{
 observations.completedAt=new Date().toISOString();observations.consoleErrors=consoleErrors;
 await writeFile(resolve(output,'observations.json'),JSON.stringify(observations,null,2)+'\n');
 if(browser)await browser.close();if(server)await new Promise(resolve=>server.close(resolve));
 console.log(JSON.stringify({phase:observations.phase,outline:observations.outline.map(x=>({width:x.width,height:x.height,operated:x.operated,hit:x.hitStack[0]})),inbox:observations.inbox,fatal:observations.fatal},null,2));
}
