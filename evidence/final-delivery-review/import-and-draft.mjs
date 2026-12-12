// Run from the repository root. Pass live to check the published site.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname } from 'node:path';
import assert from 'node:assert/strict';
import { partialDraft } from './partial-recheck.mjs';

const live = process.argv[2] === 'live';
const out = '.artifacts/final-delivery-review/retest-' + (live ? 'live' : 'local');
await mkdir(out, {recursive:true});
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'};
const server = createServer(async (req,res) => {
  const path = new URL(req.url, 'http://localhost').pathname.replace(/\/$/, '/index.html');
  try {
    const bytes = await readFile('docs'+path);
    res.writeHead(200, {'content-type': mime[extname(path)] || 'application/octet-stream'});
    res.end(bytes);
  } catch { res.writeHead(404); res.end(); }
});
if (!live) await new Promise(done => server.listen(0, '127.0.0.1', done));
const root = live ? 'https://susuky.github.io/productive-ui/' : 'http://127.0.0.1:'+server.address().port+'/';
const browser = await chromium.launch();
async function test(app,width,draft=false) {
  const cue = app === 'cue-desk', key = cue ? 'shows' : 'records';
  const fixture = JSON.parse(await readFile(new URL('./work/'+app+'.json',import.meta.url),'utf8'));
  const name = app+'-'+width+(draft ? '-draft' : '-import');
  const errors = [], screenshots = [];
  const act = el => width === 320 ? el.tap() : el.press('Enter');
  async function openPage() {
    const ctx = await browser.newContext({viewport:{width,height:width===320 ? 480 : 900},hasTouch:width===320,isMobile:width===320});
    const p = await ctx.newPage(); p.setDefaultTimeout(7000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(root+'apps/'+app+'/');
    return p;
  }
  let p = await openPage();
  const find = id => p.locator('#'+id);
  async function shot(step) {
    const file = name+'-'+step+'.jpg';
    await p.screenshot({path:out+'/'+file,quality:80});
    screenshots.push(file);
  }
  async function openData() {
    await act(find(cue ? 'data' : 'data-button'));
    await find('data-dialog').waitFor();
  }
  async function pick(data,valid=true) {
    await find(cue ? 'import' : 'import-file').setInputFiles({
      name:'backup.json', mimeType:'application/json', buffer:Buffer.from(JSON.stringify(data))
    });
    if (valid) await find('confirm-import').waitFor();
    else {
      await find(cue ? 'import-status' : 'data-status').filter({hasText:'請選擇'}).waitFor();
      await shot('rejected');
      assert.equal(await find('confirm-import').isVisible(),false);
    }
  }
  async function confirm() {
    await act(find('confirm-import'));
    await find('data-dialog').waitFor({state:'hidden'});
    await p.reload();
    await p.waitForFunction(text => document.body.innerText.includes(text), cue ? '麥克風試音' : '小陳');
  }
  async function exported() {
    const ready = p.waitForEvent('download');
    await act(find(cue ? 'export' : 'export-button'));
    const file = await ready;
    const data = JSON.parse(await readFile(await file.path(),'utf8'));
    assert.deepEqual(data[key],fixture[key]);
    return data;
  }
  let result;
  try {
    if (draft) result = await partialDraft(p,act);
    else {
      await openData(); await pick(fixture); await confirm();
      await openData(); await pick(fixture); await pick({},false);
      const broken = structuredClone(fixture);
      delete broken[key][0][cue ? 'tasks' : 'history'];
      await pick(fixture); await pick(broken,false);
      await pick(fixture); await act(find('data-close'));
      await find('data-dialog').waitFor({state:'hidden'});
      await p.waitForFunction(id => !document.getElementById(id).files.length, cue ? 'import' : 'import-file');
      await openData();
      assert.equal(await find('confirm-import').isVisible(),false);
      await exported();
      const legacy = structuredClone(fixture);
      delete legacy.view;
      await pick(legacy); await confirm(); await shot('reloaded');
      await openData();
      const transfer = await exported();
      await p.context().close();
      p = await openPage();
      await openData(); await pick(transfer); await confirm(); await shot('fresh');
      await openData(); result = await exported();
    }
    assert.deepEqual(errors,[]);
    console.log('Passed',name);
  } catch (error) {
    await shot('stopped'); throw error;
  } finally {
    await writeFile(out+'/'+name+'.json',JSON.stringify({root,version:browser.version(),errors,screenshots,result},null,2));
    await p.context().close();
  }
}
try {
  for (const width of [320,1440]) {
    for (const [app,draft] of [['cue-desk',false],['shoe-bench',false],['shoe-bench',true]]) {
      try { await test(app,width,draft); }
      catch (error) { process.exitCode=1; console.error(app,width,error.message.slice(0,400)); }
    }
  }
} finally {
  await browser.close();
  if (!live) server.close();
}
