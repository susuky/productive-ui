import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {prepareSvelteVariants} from './overlay/skills/productive-ui/scripts/svelte-source.mjs';
import {applySourceVariant, attachSourceDesign} from './overlay/skills/productive-ui/scripts/live-source.mjs';
import {orderVariants, noteVariants} from './variants.mjs';

const evidence = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(evidence, '../../..');
const runtime = path.join(repo, '.artifacts/svelte-variants-237/runtime');
const runName = process.argv[2] || 'native-1';
if (!/^[a-z0-9-]+$/.test(runName)) throw new Error('Use a simple, unused run name.');
const output = path.join(evidence, runName);
await fs.mkdir(output);
await fs.mkdir(path.join(output, 'screens'));
await fs.mkdir(path.join(output, 'source'));
const report = {
  run: runName, startedAt: new Date().toISOString(),
  browser: '/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  headless: true, steps: [], builds: [], pageErrors: [], consoleErrors: [], sourceApplications: []
};
const component = path.join(runtime, 'src/Orders.svelte');
const profile = path.join(runtime, 'profiles', runName);
let context, page, server, baseURL, build, pendingPlan;
const {chromium} = createRequire(path.join(repo, 'package.json'))('playwright');
const draft = '請分箱包裝，第二箱保留給店長\n到貨前請電話聯絡（未送出）';
const secondDraft = draft + '\n第二輪補記：雨天請放管理室。';
const unrelatedBefore = '<title>訂單 · 松川商行</title>';
const unrelatedAfter = '<title>訂單工作台 · 松川商行</title>';

async function saveJSON(name, value) {
  await fs.writeFile(path.join(output, name), JSON.stringify(value, null, 2) + '\n');
}
async function snapshot(name) {
  await fs.copyFile(component, path.join(output, 'source', name + '.svelte'));
}
async function step(name, fn) {
  const entry = {name, startedAt: new Date().toISOString()};
  report.steps.push(entry);
  try { entry.result = await fn(); entry.status = 'passed'; }
  catch (error) { entry.status = 'failed'; entry.error = error.stack || String(error); throw error; }
  finally { entry.finishedAt = new Date().toISOString(); await saveJSON('result.json', report); }
}
async function rebuild(label) {
  const result = await build();
  report.builds.push({label, ...result});
  assert.deepEqual(result.warnings, [], 'Product build must have no compiler warnings.');
}
async function openBrowser() {
  context = await chromium.launchPersistentContext(profile, {
    executablePath: report.browser, headless: true,
    viewport: {width: 1280, height: 1000}, locale: 'zh-TW', timezoneId: 'Asia/Taipei'
  });
  page = context.pages()[0] || await context.newPage();
  page.on('pageerror', error => report.pageErrors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') report.consoleErrors.push(message.text()); });
  await page.goto(baseURL);
  await page.locator('#orders-view').waitFor();
}
async function reopenBrowser() {
  await context.close();
  context = null; page = null;
  await openBrowser();
}
async function state() {
  return page.evaluate(() => ({
    query: document.querySelector('#order-search').value,
    selectedId: document.querySelector('#orders-view .order-choice[aria-pressed="true"] .order-id')?.textContent.trim() || null,
    note: document.querySelector('#order-note').value,
    noteState: document.querySelector('#note-state').textContent.trim(),
    visibleOrders: [...document.querySelectorAll('#orders-view .order-choice .order-id')].map(el => el.textContent.trim()),
    stored: JSON.parse(localStorage.getItem('songchuan-order-drafts'))
  }));
}
async function expectState(expected, label) {
  const actual = await state();
  assert.deepEqual(actual, expected, label);
  return actual;
}
async function screen(name) {
  await page.screenshot({path: path.join(output, 'screens', name + '.jpg'), fullPage: true, type: 'jpeg', quality: 88});
}
async function clickVariant(label, selector) {
  await page.getByRole('button', {name: label, exact: true}).click();
  await page.locator(selector).first().waitFor();
}
async function prepareRound(elementId, variants, round) {
  const plan = await prepareSvelteVariants(runtime, {file: 'src/Orders.svelte', elementId, variants, compileOptions: {css: 'injected'}});
  for (const candidate of plan.candidates) {
    assert.deepEqual(candidate.warnings, [], candidate.id + ' candidate must compile without warnings.');
    await fs.writeFile(path.join(output, 'source', round + '-' + candidate.id + '.svelte'), candidate.source);
  }
  assert.deepEqual(plan.previewWarnings, [], 'Scaffold must compile without warnings.');
  await saveJSON(round + '-proposal.json', plan);
  await applySourceVariant(runtime, plan.install);
  pendingPlan = plan;
  await snapshot(round + '-preview');
  await rebuild(round + '-preview');
  await page.reload();
  await page.locator('#orders-view').waitFor();
  await attachSourceDesign(page, {
    root: runtime, variants: plan.variants, previewEvent: plan.previewEvent,
    onApplied: async result => {
      pendingPlan = null;
      report.sourceApplications.push(result);
      await rebuild(round + '-accepted');
    }
  });
  await page.locator('#' + elementId).click({position: {x: 4, y: 4}});
  const picked = await page.evaluate(() => window.__puiDesign.getState().selection.selector);
  assert.equal(picked, '#' + elementId);
  return plan;
}
async function accept(round, expectedVariant) {
  await page.getByRole('button', {name: 'Accept', exact: true}).click();
  await page.waitForFunction(() => window.__puiDesign?.getState().phase === 'applied');
  const decision = await page.evaluate(() => window.__puiDesign.getState().decision);
  assert.equal(decision.source.status, 'applied');
  assert.equal(decision.source.variant, expectedVariant);
  assert.deepEqual(decision.source.files, ['src/Orders.svelte']);
  await saveJSON(round + '-accept.json', decision);
  await snapshot(round + '-accepted');
  const source = await fs.readFile(component, 'utf8');
  assert.ok(!source.includes('__puiSvelte') && !source.includes('pui:svelte-preview'), 'Accepted source must remove temporary store and branches.');
  await page.getByRole('button', {name: 'Close', exact: true}).click();
  assert.equal(await page.locator('[data-pui-design-overlay]').count(), 0);
  assert.equal(await page.locator('[data-pui-design-selected]').count(), 0);
  await rebuild(round + '-after-overlay-removal');
  const bundle = await fs.readFile(path.join(runtime, 'dist/app.js'), 'utf8');
  assert.ok(!bundle.includes('__puiSvelte') && !bundle.includes('pui:svelte-preview'), 'Clean app build must not contain the preview adapter.');
  return {decision, source};
}
async function checkViewport(width, name) {
  await page.setViewportSize({width, height: 900});
  await screen(name);
  const geometry = await page.evaluate(() => ({
    viewport: innerWidth, document: document.documentElement.scrollWidth,
    controls: [...document.querySelectorAll('input,textarea,button')].filter(el => !el.disabled).map(el => {
      const box = el.getBoundingClientRect();
      return {tag: el.tagName, label: el.getAttribute('aria-label') || el.textContent.trim() || el.id, left: box.left, right: box.right, width: box.width, height: box.height};
    })
  }));
  assert.ok(geometry.document <= width + 1, 'No horizontal page overflow at ' + width);
  assert.ok(geometry.controls.every(box => box.width > 0 && box.height >= 44 && box.left >= -1 && box.right <= width + 1), 'Original controls remain visible and usable at ' + width);
  return geometry;
}

try {
  await fs.cp(path.join(evidence, 'fixture'), runtime, {recursive: true});
  ({build} = await import(pathToFileURL(path.join(runtime, 'build.mjs')).href));
  await snapshot('before');
  await rebuild('baseline');
  server = http.createServer(async (request, response) => {
    const route = new URL(request.url, 'http://127.0.0.1').pathname;
    if (route === '/favicon.ico') { response.writeHead(204); response.end(); return; }
    const routes = {'/': ['index.html', 'text/html; charset=utf-8'], '/app.js': ['app.js', 'text/javascript; charset=utf-8'], '/app.css': ['app.css', 'text/css; charset=utf-8']};
    const item = routes[route];
    if (!item) { response.writeHead(404); response.end(); return; }
    try {
      response.writeHead(200, {'content-type': item[1], 'cache-control': 'no-store'});
      response.end(await fs.readFile(path.join(runtime, 'dist', item[0])));
    } catch (error) { response.destroy(error); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  baseURL = 'http://127.0.0.1:' + server.address().port + '/';
  report.url = baseURL;
  await openBrowser();

  let expected, orderPlan, notePlan;
  await step('01-native-product-draft', async () => {
    assert.equal(await page.locator('#orders-view .order-choice').count(), 4);
    assert.equal(await page.locator('#orders-view .payment:not(.paid)').count(), 2);
    await screen('before-desktop');
    await page.getByRole('searchbox', {name: '搜尋訂單'}).fill('林');
    await page.getByRole('button', {name: /S-1046/}).click();
    await page.getByRole('textbox', {name: '訂單備註', exact: true}).fill(draft);
    expected = await state();
    assert.equal(expected.query, '林');
    assert.equal(expected.selectedId, 'S-1046');
    assert.equal(expected.note, draft);
    assert.equal(expected.noteState, '未儲存');
    assert.deepEqual(expected.visibleOrders, ['S-1048', 'S-1046']);
    assert.equal(expected.stored.savedNotes['S-1046'], '週五下午配送。');
    await screen('before-draft');
    await checkViewport(390, 'before-390');
    await checkViewport(320, 'before-320');
    await page.setViewportSize({width: 1280, height: 1000});
    return expected;
  });

  await step('02-compile-and-mount-real-alternatives', async () => {
    orderPlan = await prepareRound('orders-view', orderVariants, 'round1');
    await expectState(expected, 'Installing the comparison preserves the native draft.');
    await clickVariant('緊湊列', '#orders-view table tbody tr');
    assert.equal(await page.locator('#orders-view table tbody tr').count(), 2);
    assert.equal(await page.locator('#orders-view .summary-grid').count(), 0);
    await expectState(expected, 'Compact structure shares component state.');
    await screen('round1-compact');
    return {compiledCandidates: orderPlan.candidates.map(v => v.id), selection: '#orders-view'};
  });

  await step('03-live-control-flow-and-state', async () => {
    await page.getByRole('searchbox', {name: '搜尋訂單'}).fill('');
    assert.equal(await page.locator('#orders-view table tbody tr').count(), 4);
    assert.equal(await page.locator('#orders-view .payment:not(.paid)').count(), 2);
    await page.getByRole('button', {name: /S-1047/}).click();
    assert.equal(await page.locator('#order-note').inputValue(), '');
    await page.getByRole('button', {name: /S-1046/}).click();
    assert.equal(await page.locator('#order-note').inputValue(), draft);
    await page.getByRole('searchbox', {name: '搜尋訂單'}).fill('沒有這筆訂單');
    assert.equal(await page.locator('#orders-view .order-choice').count(), 0);
    assert.equal(await page.locator('#orders-view .empty').textContent(), '沒有符合的訂單');
    await page.getByRole('searchbox', {name: '搜尋訂單'}).fill('林');
    await clickVariant('摘要與詳情', '#orders-view .summary-grid');
    assert.equal(await page.locator('#orders-view table').count(), 0);
    assert.equal(await page.locator('#orders-view article.order-detail').count(), 1);
    await expectState(expected, 'Summary structure preserves search, selected order and unfinished note.');
    await screen('round1-summary');
    await clickVariant('Original', '#orders-view .original-orders');
    await expectState(expected, 'Original returns to the existing structure without losing state.');
    await clickVariant('摘要與詳情', '#orders-view .summary-grid');
    return await expectState(expected, 'Returning to summary preserves the same draft.');
  });

  await step('04-accept-to-clean-source', async () => {
    const working = await fs.readFile(component, 'utf8');
    assert.equal(working.split(unrelatedBefore).length, 2);
    await fs.writeFile(component, working.replace(unrelatedBefore, unrelatedAfter));
    const accepted = await accept('round1', 'summary');
    const expectedSource = orderPlan.candidates.find(v => v.id === 'summary').source.replace(unrelatedBefore, unrelatedAfter);
    assert.equal(accepted.source, expectedSource, 'Accept keeps the chosen markup and the concurrent title edit exactly.');
    return {file: 'src/Orders.svelte', variant: 'summary', unrelatedTitlePreserved: true, cleanBuild: true};
  });

  await step('05-cold-browser-reopen-and-layout', async () => {
    await reopenBrowser();
    assert.equal(await page.locator('[data-pui-design-overlay]').count(), 0);
    assert.equal(await page.locator('#orders-view .summary-grid').count(), 1);
    assert.equal(await page.title(), '訂單工作台 · 松川商行');
    await expectState(expected, 'A new Chrome process reads the accepted source and the product draft.');
    const desktop = await checkViewport(1280, 'round1-accepted-desktop');
    const mobile390 = await checkViewport(390, 'round1-accepted-390');
    const mobile320 = await checkViewport(320, 'round1-accepted-320');
    await page.setViewportSize({width: 1280, height: 1000});
    return {coldReopen: true, desktop, mobile390, mobile320};
  });

  await step('06-second-element-and-live-note-edit', async () => {
    notePlan = await prepareRound('order-notes', noteVariants, 'round2');
    await expectState(expected, 'Second comparison starts from the accepted first-round source.');
    await clickVariant('並排備註', '#order-notes form.notes-inline > textarea');
    await expectState(expected, 'Inline note structure preserves the existing note.');
    await page.getByRole('textbox', {name: '訂單備註', exact: true}).fill(secondDraft);
    expected = await state();
    assert.equal(expected.note, secondDraft);
    assert.equal(expected.stored.savedNotes['S-1046'], '週五下午配送。');
    await screen('round2-inline');
    await clickVariant('完整備註', '#order-notes .note-editor > textarea');
    assert.equal(await page.locator('#order-notes form.notes-inline').count(), 0);
    await expectState(expected, 'A newly typed unfinished note survives a real textarea remount.');
    await screen('round2-expanded');
    await clickVariant('Original', '#order-notes form.notes-original');
    await expectState(expected, 'Original note form retains the draft typed inside another structure.');
    await clickVariant('完整備註', '#order-notes .note-editor > textarea');
    return await expectState(expected, 'Both rounds preserve the same product state.');
  });

  await step('07-second-accept-and-cold-reopen', async () => {
    const accepted = await accept('round2', 'expanded');
    assert.equal(accepted.source, notePlan.candidates.find(v => v.id === 'expanded').source);
    assert.ok(accepted.source.includes('summary-grid'));
    assert.ok(!accepted.source.includes('class="order-table"'));
    await reopenBrowser();
    assert.equal(await page.locator('[data-pui-design-overlay]').count(), 0);
    assert.equal(await page.locator('#orders-view .summary-grid').count(), 1);
    assert.equal(await page.locator('#order-notes .note-editor > textarea').count(), 1);
    await expectState(expected, 'Both accepted source changes and the unfinished note survive another new Chrome process.');
    const desktop = await checkViewport(1280, 'final-desktop');
    const mobile390 = await checkViewport(390, 'final-390');
    const mobile320 = await checkViewport(320, 'final-320');
    return {coldReopen: true, desktop, mobile390, mobile320};
  });

  await step('08-native-save-restore-and-search', async () => {
    await page.getByRole('button', {name: '儲存備註', exact: true}).click();
    assert.equal(await page.locator('#note-state').textContent(), '已儲存');
    await page.getByRole('textbox', {name: '訂單備註', exact: true}).fill('暫時改寫，接著還原');
    await page.getByRole('button', {name: '還原', exact: true}).click();
    assert.equal(await page.locator('#order-note').inputValue(), secondDraft);
    await page.reload();
    await page.locator('#orders-view .summary-grid').waitFor();
    const saved = await state();
    assert.equal(saved.query, '林');
    assert.equal(saved.selectedId, 'S-1046');
    assert.equal(saved.note, secondDraft);
    assert.equal(saved.noteState, '已儲存');
    assert.equal(saved.stored.savedNotes['S-1046'], secondDraft);
    await page.getByRole('searchbox', {name: '搜尋訂單'}).fill('');
    assert.equal(await page.locator('#orders-view .order-choice').count(), 4);
    await page.getByRole('button', {name: /S-1047/}).click();
    assert.equal(await page.locator('.order-detail .payment').textContent(), '待付款');
    await page.getByRole('searchbox', {name: '搜尋訂單'}).fill('林');
    await page.getByRole('button', {name: /S-1046/}).click();
    await screen('final-saved-320');
    assert.deepEqual(report.pageErrors, []);
    assert.deepEqual(report.consoleErrors, []);
    await snapshot('final');
    return await state();
  });
  report.status = 'passed';
} catch (error) {
  report.status = 'failed';
  report.error = error.stack || String(error);
  try { await snapshot('failure'); } catch {}
  try { if (page) await screen('failure'); } catch {}
  process.exitCode = 1;
} finally {
  if (pendingPlan) {
    try {
      await applySourceVariant(runtime, pendingPlan.cancel);
      report.cancelledUnacceptedSource = true;
    } catch (error) { report.cleanupSourceError = error.message; process.exitCode = 1; }
  }
  if (context) {
    try { await context.close(); context = null; report.browserClosed = true; }
    catch (error) { report.browserCloseError = error.message; process.exitCode = 1; }
  }
  if (server) {
    await new Promise(resolve => server.close(resolve));
    report.serverClosed = true;
  }
  if (!context) {
    await fs.rm(profile, {recursive: true, force: true});
    report.profileRemoved = true;
  }
  report.finishedAt = new Date().toISOString();
  await saveJSON('result.json', report);
  console.log(JSON.stringify({run: runName, status: report.status, passed: report.steps.filter(s => s.status === 'passed').length, total: report.steps.length, report: path.join(output, 'result.json'), error: report.error}));
}
