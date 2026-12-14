import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { auditInterface } from '../skills/productive-ui/scripts/audit-interface.mjs';
import { enlargeText, restoreText } from '../skills/productive-ui/scripts/text-enlargement.mjs';
import { measureWorkspace } from '../skills/productive-ui/scripts/measure-workspace.mjs';

const app = 'docs/apps/recall';
const evidence = process.env.RECALL_EVIDENCE_DIR;
if (evidence) await mkdir(evidence, { recursive: true });
await mkdir('.artifacts', { recursive: true });
const temp = await mkdtemp(path.resolve('.artifacts/recall-check-'));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.csv': 'text/csv; charset=utf-8' };
const server = createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const target = pathname === '/apps/recall/' ? '/apps/recall/index.html' : pathname;
  if (!/^\/(apps\/recall\/[\w.-]+|assets\/fonts\/manrope-latin.woff2)$/.test(target)) return res.writeHead(404).end();
  const file = await readFile('docs' + target).catch(() => null);
  if (!file) return res.writeHead(404).end();
  res.setHeader('Content-Type', mime[path.extname(target)]);
  res.end(file);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}/apps/recall/`;
const browser = await chromium.launch();
let persistent, page;
const errors = [];
const action = name => page.locator(`[data-action="${name}"]:visible`);
const click = name => action(name).first().click();
// Read after any already-queued writes from either tab.
const saved = () => page.evaluate(() => navigator.locks.request('recall.workspace.v1',
  () => JSON.parse(localStorage.getItem('recall.workspace.v1'))));
const deck = async () => { const s = await saved(); return s.decks[s.selected]; };
const submit = () => page.locator('#panel [type="submit"].primary').click();
const capture = async name => {
  if (evidence) await page.screenshot({ path: path.join(evidence, name + '.png'), animations: 'disabled' });
};
const file = (name, content) => ({ name, mimeType: name.endsWith('csv') ? 'text/csv' : 'application/json', buffer: Buffer.from(content) });
const visible = selector => page.locator(selector).waitFor({ state: 'visible' });

async function open(width = 1440, height = 900, locale = 'en-US') {
  const context = await browser.newContext({ viewport: { width, height }, locale, hasTouch: width <= 390 });
  page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (['error', 'warning'].includes(msg.type())) errors.push(msg.text()); });
  await page.goto(url);
  assert.equal(page.url(), url);
  assert.match(await page.title(), /Recall/);
  await visible('.welcome');
}
async function noOverflow() {
  const widths = await page.evaluate(() => [document.documentElement, ...document.querySelectorAll('dialog[open]')]
    .map(el => [el.clientWidth, el.scrollWidth]));
  for (const [visibleWidth, content] of widths) assert(content <= visibleWidth + 1, JSON.stringify(widths));
}
async function audit(root, name) {
  // Measure the answer after its 150 ms reveal animation has finished.
  await page.locator('.meaning').evaluateAll(nodes =>
    Promise.all(nodes.flatMap(node => node.getAnimations().map(animation => animation.finished))));
  await noOverflow();
  await capture(name);
  const result = await page.evaluate(auditInterface, { root, minTextPx: 14, targetPx: 24 });
  const axe = await new AxeBuilder({ page }).analyze();
  assert.deepEqual(axe.violations.map(v => [v.id, v.nodes.map(n => n.target)]), [], name + ' axe');
  assert.deepEqual(result.findings, [], name + ' rendered checks');
}
let transfer = 0;
async function download() {
  const event = page.waitForEvent('download');
  await click('export');
  const artifact = await event;
  const savedPath = path.join(temp, ++transfer + "-" + artifact.suggestedFilename());
  await artifact.saveAs(savedPath);
  return { savedPath, data: JSON.parse(await readFile(savedPath, 'utf8')) };
}
async function newDeck(name) {
  await click('new');
  await page.fill('#name', name);
  await page.keyboard.press('Enter');
  assert.equal((await deck()).name, name);
}

try {
  const plain = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 480 } });
  await plain.goto(url);
  const [exampleFile] = await Promise.all([plain.waitForEvent('download'), plain.locator('a[download]').click()]);
  const template = path.join(temp, 'french.csv');
  await exampleFile.saveAs(template);
  await plain.close();
  await open(320, 480);
  await click('csv');
  await page.fill('#csv-name', 'Forest walk');
  await page.setInputFiles('#csv-file', template);
  await page.waitForFunction(() => document.querySelector('#header').checked);
  await page.reload();
  assert.equal(await page.inputValue('#csv-name'), 'Forest walk');
  await submit();
  await submit();
  assert.deepEqual((await deck()).cards.map(c => [c.front, c.back]), [['le sentier','小徑'], ['la clairière','林間空地']]);
  await page.keyboard.press('Space');
  await page.keyboard.press('1');
  await page.keyboard.press('Space');
  assert.equal(await page.textContent('.meaning'), '林間空地');
  await page.context().close();
  console.log('PASS static CSV download, first deck from a restored CSV draft and keyboard review');

  await open(390, 844, 'zh-TW');
  await audit('body', 'empty');
  await newDeck('海邊的鳥');
  await click('add');
  await page.fill('#front', '黑面琵鷺');
  await submit();
  assert(await page.locator('#back[aria-invalid]').isVisible());
  await page.fill('#back', 'Black-faced spoonbill');
  await page.click('[name="more"]');
  await page.fill('#front', '白鷺鷥');
  await page.fill('#back', 'egret');
  await page.reload();
  assert.equal(await page.inputValue('#front'), '白鷺鷥');
  await submit();
  await page.locator('.question').tap();
  assert.equal(await page.textContent('.meaning'), 'Black-faced spoonbill');
  await click('again');
  assert.deepEqual((await deck()).queue, [1, 0]);
  await click('undo');
  assert.deepEqual((await deck()).queue, [0, 1]);
  await click('again');
  await page.locator('.question').press('Space');
  await page.keyboard.press('2');
  assert.equal(await page.textContent('.term'), '黑面琵鷺');
  await page.reload();
  assert.deepEqual((await deck()).queue, [0]);
  await page.keyboard.press('Control+z');
  assert.equal(await page.textContent('.meaning'), 'egret');
  await click('edit');
  await page.fill('#back', 'an egret');
  await page.keyboard.press('Control+Enter');
  assert.equal(await page.textContent('.meaning'), 'an egret');
  await click('known');
  await click('reveal');
  await page.reload();
  assert.equal(await page.textContent('.meaning'), 'Black-faced spoonbill');
  await click('known');
  await visible('.welcome');
  const completed = await deck();
  assert.equal(completed.queue.length, 0);
  const tomorrow = await page.evaluate(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 9).toISOString();
  });
  await page.clock.setFixedTime(new Date(tomorrow));
  await page.reload();
  assert.deepEqual((await page.locator('.term').allTextContents()), ['黑面琵鷺']);
  await click('reveal');
  assert.equal(await action('known').locator('small').textContent(), '3 天後');
  await click('again');
  await click('reveal');
  await click('known');
  await click('reveal');
  assert.equal(await action('known').locator('small').textContent(), '明天');
  console.log('PASS mobile creation, draft recovery, retry order, undo, day rollover and corrected answers');

  await click('decks');
  await newDeck('線上課程');
  await click('csv');
  const csv = 'question,answer\r\n"two, three","四、五"\r\n"line 1\nline 2","it""s a test"\r\n';
  const source = page.locator('#csv-source');
  await source.fill(csv + 'broken,');
  await submit();
  await audit('#panel', 'csv-error');
  assert.match(await page.textContent('#error'), /5/);
  assert.equal((await deck()).cards.length, 0);
  await source.fill('X,Y\na,b');
  await page.locator('#header').check();
  await source.fill('X,Y\na,c');
  assert(await page.isChecked('#header'));
  await source.fill(csv);
  await submit();
  assert(await page.isChecked('#header'));
  await submit();
  assert.deepEqual((await deck()).cards.map(c => [c.front, c.back]), [['two, three', '四、五'], ['line 1\nline 2', 'it"s a test']]);
  await click('settings');
  await click('csv');
  await page.setInputFiles('#csv-file', file('c.csv', '\uFEFF字根,解釋\n"混合 <字>","第一行\n第二行"'));
  await page.waitForFunction(() => document.querySelector('#csv-source').value.startsWith('字根'));
  await submit();
  await submit();
  assert.equal((await deck()).cards[3].back, '第一行\n第二行');
  await click('all');
  await audit('#library', 'cards');
  await page.fill('#search', 'abcdefgh');
  assert(await page.locator('#empty').innerText());
  await page.fill('#search', '第二');
  await click('row');
  await page.fill('#front', '課本 <字>');
  await submit();
  assert.equal(await page.inputValue('#search'), '第二');
  await page.keyboard.press('Escape');
  await click('settings');
  await click('rename');
  await page.fill('#name', '課堂筆記');
  await submit();
  await click('decks');
  await page.locator('#panel [data-index="0"]').click();
  assert.equal(await page.textContent('.meaning'), 'Black-faced spoonbill');
  await click('backup');
  await audit('#panel', 'backup');
  const first = await download();
  assert.deepEqual(first.data, await saved());
  assert.equal(first.data.decks[1].cards[3].front, '課本 <字>');
  console.log('PASS quoted CSV paste and file, error repair, searchable corrections, rename and independent deck progress');

  await open();
  await page.clock.setFixedTime(new Date(tomorrow));
  await click('backup');
  await page.setInputFiles('#backup-file', first.savedPath);
  await click('import');
  assert.deepEqual(await saved(), first.data);
  await click('edit');
  await page.fill('#back', 'A corrected answer on the second device');
  await submit();
  await click('language');
  await click('backup');
  const second = await download();
  assert.equal(second.data.decks[0].cards[0].back, 'A corrected answer on the second device');
  assert.deepEqual(second.data.decks[1], first.data.decks[1]);
  const broken = structuredClone(second.data);
  broken.decks[0].queue = [999];
  for (const data of ['{bad json', JSON.stringify(broken)]) {
    await page.setInputFiles('#backup-file', file('invalid.json', data));
    await visible('#error:not(:empty)');
    assert.deepEqual(await saved(), second.data);
  }
  await page.setInputFiles('#backup-file', first.savedPath);
  await click('import');
  assert.deepEqual((await saved()).decks, [...second.data.decks, ...first.data.decks]);
  assert.match(await page.textContent('#toolbar bdi'), /2\/2$/);
  await click('settings');
  await click('deleteDeck');
  await page.keyboard.press('Escape');
  assert.equal((await saved()).decks.length, 4);
  await click('deleteDeck');
  await page.click('#confirm .danger');
  assert.equal((await saved()).decks.length, 3);
  console.log('PASS exact transfer to a clean browser, continued editing, invalid JSON recovery and non-destructive reimport');

  await click('edit');
  const previous = await saved();
  await page.evaluate(() => {
    window.setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = () => { throw new DOMException('Storage full', 'QuotaExceededError'); };
  });
  await page.fill('#front', 'Pending change');
  await visible('#draft-notice');
  assert.deepEqual(await saved(), previous);
  assert.equal((await download()).data.draft.front, 'Pending change');
  await page.evaluate(() => { Storage.prototype.setItem = window.setItem; });
  await click('retry');
  await page.reload();
  assert.equal(await page.inputValue('#front'), 'Pending change');
  await submit();
  assert.equal(await page.textContent('.term'), 'Pending change');
  await click('edit');
  await click('deleteCard');
  await page.click('#confirm .danger');
  assert.equal((await deck()).cards.length, 3);
  console.log('PASS failed write, draft export, retry, restart and card deletion');

  await open(320, 568);
  await click('sample');
  await page.locator('.question').tap();
  const original = await saved();
  const other = await page.context().newPage();
  other.setDefaultTimeout(4000);
  await other.goto(url);
  await click('decks');
  await newDeck('Tokyo');
  await click('add');
  await page.fill('#front','東京');
  await page.fill('#back','Tokyo');
  await submit();
  await other.locator('[data-action="known"]').click();
  await page.reload();
  const shared = await saved();
  assert.equal(shared.decks.length, original.decks.length + 1);
  assert.equal(shared.decks.at(-1).cards[0].front,'東京');
  assert.equal(shared.decks[original.selected].queue.length, original.decks[original.selected].queue.length - 1);
  await click('add');
  await other.locator('[data-action="add"]:visible').first().click();
  await other.fill('#front','Their draft');
  await page.fill('#front','My draft');
  await visible('#draft-notice [data-action="reload"]');
  assert.equal((await saved()).draft.front,'Their draft');
  assert.equal((await download()).data.draft.front,'My draft');
  await click('reload');
  await page.locator('#confirm .primary').click();
  await page.waitForFunction(()=>document.querySelector('#front')?.value==='Their draft');
  await other.close();
  console.log('PASS another tab keeps the new deck, rating and recoverable conflicting drafts');

  await open(390, 640);
  const tabs = [page, await page.context().newPage()];
  await tabs[1].goto(url);
  await Promise.all(tabs.map(tab => tab.locator('[data-action="new"]').click()));
  const names = ['Birds', 'Forests'];
  await Promise.all(tabs.map((tab, i) => tab.fill('#name', names[i])));
  await Promise.all(tabs.map(tab => tab.keyboard.press('Enter')));
  await Promise.all(tabs.map(tab => tab.reload()));
  const committed = await deck();
  assert(names.includes(committed.name));
  const interrupted = names.findIndex(name => name !== committed.name);
  page = tabs[interrupted];
  await visible('#notice [data-action="reload"]');
  assert.equal(await page.textContent('#toolbar bdi'), names[interrupted]);
  assert.equal((await download()).data.decks[0].name, names[interrupted]);
  assert.equal((await deck()).name, committed.name);
  await capture('conflict');
  await page.context().close();
  console.log('PASS simultaneous deck creation and immediate reload retain both versions');

  await open(1487, 1058);
  await click('sample');
  for (let i = 0; i < 3; i++) { await click('reveal'); await click('known'); }
  await click('reveal');
  for (const [width, height] of [[1487, 1058], [1440, 881], [1440, 880], [1280, 720], [1024, 768], [833, 850], [832, 850], [529, 760], [528, 760], [390, 844], [390, 625], [390, 624], [320, 480]]) {
    await page.setViewportSize({ width, height });
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
    await noOverflow();
    assert.equal(await page.textContent('.meaning'), 'a clearing in the woods');
    const controls = await page.evaluate(measureWorkspace, { workspace: '.ratings' });
    assert(controls.workspace.fullyVisible, `Ratings at ${width} × ${height}`);
    if ([1487, 390, 320].includes(width) && ![625, 624].includes(height)) {
      await audit('body', 'review-' + width);
      const stats = await page.evaluate(measureWorkspace, { workspace: '.sheet', text: '.term' });
      console.log(width, 'card height', stats.workspace.visibleHeight, 'ratings fully visible', controls.workspace.fullyVisible);
    }
    await click('edit');
    await noOverflow();
    assert(await page.locator('#front:focus').isVisible());
    if ([1487, 390, 320].includes(width) && ![625, 624].includes(height)) {
      await audit('#panel', 'edit-' + width);
      const save = await page.evaluate(measureWorkspace, { workspace: '#panel [type="submit"]' });
      assert(save.workspace.fullyVisible);
    }
    await page.keyboard.press('Escape');
    assert(await page.locator('[data-action="edit"]:focus').isVisible());
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await click('edit');
  await page.fill('#back', 'an open space among the trees');
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [label, scale] of [['root', 2], ['fixed', { factor: 2, includeRoot: false }]]) {
    await page.evaluate(enlargeText, scale);
    await capture('large-editor-' + label);
    await noOverflow();
    assert.equal(await page.inputValue('#back'), 'an open space among the trees');
    await submit();
    await page.evaluate(restoreText);
    await page.evaluate(enlargeText, scale);
    await capture('large-review-' + label);
    await noOverflow();
    assert.equal(await page.textContent('.meaning'), 'an open space among the trees');
    await click('edit');
    await page.evaluate(restoreText);
  }
  console.log('PASS rendered checks, axe, focus return, breakpoint resizing and both 200% text modes');

  const profile = path.join(temp, 'profile');
  const options = { headless: true, locale: 'en-US', viewport: { width: 390, height: 844 } };
  persistent = await chromium.launchPersistentContext(profile, options);
  page = persistent.pages()[0];
  await page.goto(url);
  await click('sample');
  await click('reveal');
  await click('again');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  const offline = await saved();
  await persistent.close();
  persistent = await chromium.launchPersistentContext(profile, options);
  await persistent.setOffline(true);
  page = persistent.pages()[0];
  await page.goto(url + '?from=work');
  assert.deepEqual(await saved(), offline);
  await click('undo');
  await page.reload();
  assert.equal(await page.textContent('.term'), 'le sentier');
  await click('backup');
  assert.deepEqual((await download()).data, await saved());
  console.log('PASS cold browser restart offline, undo, reload and export');
  assert.deepEqual(errors, []);
  if (process.env.RECALL_CAPTURE === '1') {
    await open(1487, 1058);
    await click('sample');
    for (let i = 0; i < 3; i++) { await click('reveal'); await click('known'); }
    await click('reveal');
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(app, 'preview.jpg'), quality: 85, animations: 'disabled' });
    await page.setViewportSize({ width: 320, height: 480 });
    await page.screenshot({ path: path.join(app, 'phone.jpg'), quality: 88, animations: 'disabled' });
  }
} catch (error) {
  if (page && evidence) await capture('failure');
  throw error;
} finally {
  await persistent?.close();
  await browser.close();
  await new Promise(resolve => server.close(resolve));
  await rm(temp, { recursive: true, force: true });
}
