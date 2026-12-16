// Author checks. All actions use the rendered product, and Python's CSV reader checks the downloads.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import AxeBuilder from '@axe-core/playwright';
import {auditInterface} from '../../../skills/productive-ui/scripts/audit-interface.mjs';
import {enlargeText, restoreText} from '../../../skills/productive-ui/scripts/text-enlargement.mjs';
import {measureWorkspace} from '../../../skills/productive-ui/scripts/measure-workspace.mjs';

process.env.WORK_PRODUCTS_OUTPUT_DIR = '.artifacts/design-intelligence/patchsheet-product';
process.env.BROWSER_CHANNEL ||= 'chromium';
const {browser, open, work, done} = await import('../../../scripts/work-products/helpers.mjs');
const example = resolve('docs/apps/patchsheet/example.csv');
const fixture = fileURLToPath(new URL('crew.csv', import.meta.url));
const readCsv = path => JSON.parse(execFileSync('python3', ['-c',
  'import csv,sys,json\nwith open(sys.argv[1],encoding="utf-8-sig",newline="") as f: print(json.dumps(list(csv.reader(f,strict=True))))', path]));
const original = readCsv(example);
const crew = work + '/crew-input.csv';
const raw = await readFile(fixture, 'utf8');
await writeFile(crew, '\uFEFF' + raw.replace(/\r?\n/g, '\r\n'));
const incoming = readCsv(crew);
const runs = [[1440, 900], [390, 640], [320, 480]];
let downloads = 0;
const checked = p => p.locator('.row:has(:checked) .ch').allTextContents();
const row = (p, n) => p.locator('.row').nth(n - 1);
const choose = (p, name) => p.getByRole('button', {name: 'Select ' + name, exact: true});
const use = async locator => (await locator.page().evaluate(() => navigator.maxTouchPoints)) ? locator.tap() : locator.click();
const useId = (p, id) => use(p.locator('#' + id));
const focusVisible = async p => {
  const result = await p.evaluate(() => {
    const c = document.activeElement;
    const b = c.getBoundingClientRect();
    const hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
    const r = c.closest('.row')?.getBoundingClientRect() || b;
    const work = document.querySelector('.work');
    return {target:c.outerHTML.slice(0,130), top:r.top, bottom:r.bottom, inside:c.contains(hit),
      toolbar:getComputedStyle(work).position === 'sticky' ? work.getBoundingClientRect().bottom : 0};
  });
  assert(result.inside && result.top >= result.toolbar - 1 && result.bottom <= p.viewportSize().height + 1, JSON.stringify(result));
};

async function swapSet(p, index) {
  await useId(p, 'show');
  await use(p.locator('#sets button').nth(index));
}

async function load(p, path) {
  const chooser = p.waitForEvent('filechooser');
  await useId(p, 'open');
  await (await chooser).setFiles(path);
  await p.waitForFunction(() => !document.querySelector('#open').disabled);
}

async function save(p, name, expected) {
  const path = work + '/' + p.viewportSize().width + '-' + name + '.csv';
  const event = p.waitForEvent('download');
  await useId(p, 'csv');
  const file = await event;
  assert(file.suggestedFilename().endsWith('.csv'));
  await file.saveAs(path);
  assert.deepEqual(readCsv(path), expected, 'CSV mismatch in ' + path);
  downloads++;
  return path;
}

async function nativeEdit(field, phrase) {
  await field.focus();
  await field.press('Control+End');
  const before = await field.inputValue();
  await field.pressSequentially(phrase, {delay:18});
  assert.equal(await field.inputValue(), before + phrase);
  await field.press('Control+z');
  assert.equal(await field.inputValue(), before, 'one native Undo should remove a continuous insertion');
  await field.press('Control+Shift+z');
  assert.equal(await field.inputValue(), before + phrase);
}

async function walkthrough(width, height) {
  const p = await open('patchsheet', width, height);
  const set = p.locator('#show');
  const textarea = field => p.locator('textarea[name=' + field + ']');
  const replacement = p.locator('#replace');
  const prompts = [];
  let accept = false;
  p.on('dialog', dialog => {
    prompts.push(dialog.message());
    return accept ? dialog.accept() : dialog.dismiss();
  });
  await save(p, 'initial', original);
  await useId(p, 'show');
  const sample = p.waitForEvent('download');
  await use(p.locator('#shows a'));
  assert.deepEqual(readCsv(await (await sample).path()), original);
  downloads++;
  await p.keyboard.press('Escape');
  assert(await set.evaluate(node => node === document.activeElement));
  const y = () => row(p, 1).evaluate(el => el.getBoundingClientRect().top + window.scrollY);
  const before = await y();
  const group = choose(p, 'V7 ×4');
  if (width === 1440) await group.press('Space');
  else await use(group);
  assert.equal(await y(), before);
  assert.deepEqual(await checked(p), ['03', '07', '10', '12']);
  await use(row(p, 12).locator('label'));
  assert.deepEqual(await checked(p), ['03', '07', '10']);
  assert.equal(await group.getAttribute('aria-pressed'), 'mixed');
  await nativeEdit(replacement, 'VX 9');
  assert.equal(await p.locator('#assign').textContent(), 'Apply 3');
  await useId(p, 'scope');
  assert.match(await p.locator('#affected').innerText(), /03.*Lead vocal/);
  assert.equal(await p.locator('#affected > div').count(), 3);
  await use(p.locator('#details .close'));
  await useId(p, 'assign');
  await focusVisible(p);
  const updated = structuredClone(original);
  for (const i of [3, 7, 10]) updated[i][5] = 'VX 9';
  await save(p, 'swap', updated);
  await useId(p, 'undo');
  await focusVisible(p);
  await save(p, 'restored', original);
  await swapSet(p, 1);
  assert.equal(await p.locator('.row').count(), 8);
  assert(await p.locator('#undo').isDisabled());
  await use(row(p, 6).locator('.edit'));
  await nativeEdit(textarea('Source'), ' guest');
  await textarea('Mic').fill('K9, "A"');
  await textarea('Stand').fill('Tall\nboom');
  await useId(p, 'save');
  await focusVisible(p);
  const low = structuredClone(original);
  for (const data of [low, updated]) data[18].splice(4, 3, 'Backing vocal guest', 'K9, "A"', 'Tall\nboom');
  await save(p, 'other', low);
  await p.context().setOffline(true);
  await p.reload();
  assert.match(await set.innerText(), /Low Tide/);
  await swapSet(p, 0);
  await use(row(p, 1).locator('.edit'));
  await useId(p, 'save');
  assert(await p.locator('#redo').isEnabled(), 'unchanged save keeps redo');
  await useId(p, 'redo');
  await focusVisible(p);
  await save(p, 'offline-redo', updated);
  await use(row(p, 3).locator('.edit'));
  await nativeEdit(textarea('Source'), ' center');
  await p.keyboard.press('Escape');
  await save(p, 'cancel', updated);
  await use(choose(p, 'D4 ×2'));
  await nativeEdit(replacement, 'Another');
  await p.reload();
  assert.equal(await replacement.inputValue(), 'Another');
  assert.deepEqual(await checked(p), ['01','06']);
  await useId(p, 'clear');
  assert.deepEqual(await checked(p), []);
  await p.context().setOffline(false);

  for (const bad of ['Stage,Artist\nA,B', raw + 'too,few\n', raw + '"unfinished', raw.replace('Stand,', 'Mic,')]) {
    await load(p, {name:'bad.csv', mimeType:'text/csv', buffer:Buffer.from(bad)});
    assert(await p.locator('#problem').isVisible());
    assert.equal(prompts.length, 0);
    assert(await p.locator('#undo').isEnabled());
  }
  await save(p, 'after-errors', updated);
  await load(p, crew);
  assert.equal(prompts.length, 1);
  await save(p, 'declined', updated);
  accept = true;
  await load(p, crew);
  assert.equal(prompts.length, 2);
  assert.match(await set.innerText(), /海風/);
  assert(await p.locator('#undo').isDisabled());
  await save(p, 'reordered', incoming);
  const oneLine = await p.locator('.ch').evaluateAll(nodes => nodes.every(node =>
    node.getBoundingClientRect().height <= parseFloat(getComputedStyle(node).lineHeight) + 1));
  assert(oneLine, 'four-digit channels must stay together on the input list');
  await useId(p, 'show');
  assert.equal(await p.locator('#sets button').count(), 4);
  await p.keyboard.press('Escape');
  await use(choose(p, 'V7 ×3'));
  assert.deepEqual(await checked(p), ['0003','0007','0012']);
  await use(row(p, 2).locator('label'));
  await use(row(p, 5).locator('label'));
  await replacement.fill('D4');
  assert.equal(await p.locator('#assign').innerText(), 'Apply 2');
  assert.equal(await p.locator('#channels').textContent(), 'Ch 0003, 0012');
  await replacement.fill('New "A", 海');
  await useId(p, 'assign');
  const changed = structuredClone(incoming);
  for (const i of [1, 7, 8]) changed[i][4] = 'New "A", 海';
  await save(p, 'mixed', changed);
  await useId(p, 'undo');
  await save(p, 'mixed-undo', incoming);
  await useId(p, 'redo');
  await use(row(p, 4).locator('.edit'));
  await textarea('Stand').fill('Desk, 2');
  await useId(p, 'save');
  changed[7][1] = 'Desk, 2';
  await p.reload();
  const file = await save(p, 'handoff', changed);
  assert((await readFile(file, 'utf8')).startsWith('\uFEFF'));
  await p.context().close();

  const q = await open('patchsheet', width, height);
  await load(q, file);
  assert.equal(await q.locator('.row').count(), 5);
  await save(q, 'received', changed);
  await swapSet(q, 2);
  assert.match(await q.locator('#show').innerText(), /Deck/);
  await use(q.locator('.edit'));
  await q.locator('textarea[name=Source]').fill('鼓, "K"\n低音');
  await useId(q, 'save');
  const next = structuredClone(changed);
  next[4][6] = '鼓, "K"\n低音';
  await q.reload();
  await save(q, 'continued', next);
  await useId(q, 'undo');
  await save(q, 'continued-undo', changed);
  await q.context().close();
  console.log(width, 'CSV handoff, set isolation, native and saved Undo, Redo, offline, cancel and invalid input passed');
}

async function audit(p, label, measure = false) {
  const width = p.viewportSize().width;
  const reading = measure ? await p.evaluate(measureWorkspace, {workspace:'.desk', records:'.row', text:'.source'}) : null;
  const rendered = await p.evaluate(auditInterface, {minTextPx:14});
  const {violations} = await new AxeBuilder({page:p}).analyze();
  await writeFile(work + '/' + width + '-' + label + '.json', JSON.stringify({reading, rendered, violations}, null, 2));
  assert.deepEqual(rendered.findings, [], width + ' ' + label + ' rendered findings');
  assert.deepEqual(violations.map(item => item.id), [], width + ' ' + label + ' axe findings');
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  if (reading) console.log(width, label, reading.records.fullyVisible, 'complete rows');
}

async function viewChecks(width, height) {
  const p = await open('patchsheet', width, height);
  const shot = suffix => p.screenshot({path:work + '/' + width + '-' + suffix + '.jpg', quality:93});
  const y = () => row(p, 1).evaluate(el => Math.round(el.getBoundingClientRect().top + scrollY));
  const check = n => row(p, n).locator('input');
  const field = p.locator('#replace');
  await audit(p, 'initial', true);
  await useId(p, 'show');
  await audit(p, 'sets');
  await p.keyboard.press('Escape');
  await use(row(p, 3).locator('.edit'));
  await p.locator('textarea[name=Source]').fill('Lead, center');
  await audit(p, 'editor');
  await shot('editor');
  await useId(p, 'save');
  for (const scale of [null, 2, {factor:2, includeRoot:false}]) {
    const label = !scale ? 'normal' : scale === 2 ? 'double' : 'fixed-root';
    await p.evaluate(() => window.scrollTo(0,0));
    if (scale) {
      const report = await p.evaluate(enlargeText, scale);
      assert(report.complete && report.fontMismatchCount === 0, 'actual 200% typography');
    }
    const start = await y();
    const group = choose(p, 'V7 ×4');
    if (width === 1440) await group.press('Space');
    else await group.tap({position:{x:8, y:8}});
    assert.deepEqual(await checked(p), ['03','07','10','12']);
    await nativeEdit(field, 'V7 S');
    assert.equal(await y(), start, label + ': selecting a destination moved channel 01');
    await p.evaluate(() => window.scrollTo(0,0));
    await shot(label);
    await audit(p, label, true);
    await useId(p, 'scope');
    await audit(p, label + '-scope');
    await p.keyboard.press('Escape');
    await check(8).press('Space');
    await check(8).press('Space');
    for (let i = 0; i < 14; i++) {
      await p.keyboard.press('Shift+Tab');
      await focusVisible(p);
    }
    assert(await check(1).evaluate(el => el === document.activeElement));
    await shot(label + '-backtab');
    await use(row(p, 12).locator('label'));
    assert.deepEqual(await checked(p), ['03','07','10']);
    await useId(p, 'assign');
    await focusVisible(p);
    assert.equal(await row(p, 3).locator('.mic').innerText(), 'V7 S');
    assert.equal(await row(p, 12).locator('.mic').innerText(), 'V7');
    await p.keyboard.press('Control+z');
    await focusVisible(p);
    assert.equal(await row(p, 3).locator('.mic').innerText(), 'V7');
    await p.keyboard.press('Control+Shift+z');
    await p.keyboard.press('Control+z');
    if (scale) await p.evaluate(restoreText);
  }
  for (let i = 1; i <= 12; i++) await use(row(p, i).locator('label'));
  const start = await y();
  await field.fill('C8');
  assert.equal(await p.locator('#assign').textContent(), 'Apply 10');
  assert.equal(await y(), start, 'count changed toolbar height');
  await useId(p, 'clear');
  await use(choose(p, 'C8 ×2'));
  await use(row(p,4).locator('label'));
  await use(row(p,12).locator('label'));
  await field.fill('D4');
  await check(12).focus();
  await p.setViewportSize({width:320, height:480});
  await p.waitForFunction(() => document.activeElement.getBoundingClientRect().bottom <= innerHeight);
  await focusVisible(p);
  assert.equal(await p.locator('#channels').textContent(), 'Ch 05, 12');
  await useId(p, 'assign');
  await focusVisible(p);
  await useId(p, 'undo');
  await focusVisible(p);
  assert.equal(await row(p, 5).locator('.mic').textContent(), 'C8');
  assert.equal(await row(p,12).locator('.mic').textContent(), 'V7');
  await p.context().close();
  console.log(width, 'keyboard, selection stability, resize and text scaling passed');
}

async function persistence() {
  const {chromium} = await import('playwright');
  const {mkdtemp, rm} = await import('node:fs/promises');
  const {productOrigin} = await import('../../../scripts/work-products/helpers.mjs');
  const folder = await mkdtemp(work + '/cold-');
  const url = productOrigin + '/apps/patchsheet/';
  const profile = offline => chromium.launchPersistentContext(folder, {
    channel:process.env.BROWSER_CHANNEL, offline, hasTouch:true, isMobile:true, viewport:{width:320,height:480}
  });
  let ctx;
  try {
    ctx = await profile(false);
    let p = ctx.pages()[0];
    p.setDefaultTimeout(5000);
    await p.goto(url);
    await p.evaluate(() => navigator.serviceWorker.ready);
    // Continue the actual 320px handoff in a separate browser process with an empty profile.
    const downloaded = work + '/320-handoff.csv';
    const received = readCsv(downloaded);
    await load(p, downloaded);
    await use(choose(p, 'New "A", 海 ×3'));
    await p.locator('#replace').fill('Wireless S');
    await p.locator('#assign').press('Enter');
    const expected = structuredClone(received);
    for (const i of [1, 7, 8]) expected[i][4] = 'Wireless S';
    await ctx.close();
    ctx = await profile(true);
    p = ctx.pages()[0];
    p.setDefaultTimeout(5000);
    const page = await p.goto(url);
    assert(page.fromServiceWorker());
    assert.match(await p.locator('#show').innerText(), /海風/);
    await save(p, 'cold-start', expected);
    await useId(p, 'undo');
    await save(p, 'cold-undo', received);
    await useId(p, 'redo');
    await p.evaluate(() => {
      window.originalWrite = Storage.prototype.setItem;
      Storage.prototype.setItem = () => { throw new Error('Simulated unavailable storage'); };
    });
    await use(row(p, 1).locator('.edit'));
    await p.locator('textarea[name=Source]').fill('Center');
    await useId(p, 'save');
    assert(await p.locator('#storage').isVisible());
    expected[1][6] = 'Center';
    await save(p, 'unsaved', expected);
    await p.evaluate(() => { Storage.prototype.setItem = window.originalWrite; });
    await use(row(p, 2).locator('.edit'));
    await p.locator('textarea[name=Stand]').fill('Long boom');
    await useId(p, 'save');
    expected[3][1] = 'Long boom';
    assert(await p.locator('#storage').isHidden());
    await p.reload();
    await save(p, 'recovered', expected);
    console.log('320 cold offline start, storage failure, export and successful next write passed');
  } finally {
    await ctx?.close();
    await rm(folder, {recursive:true,force:true});
  }
}

try {
  console.log('Patchsheet author checks', browser.version());
  for (const size of runs) await viewChecks(...size);
  for (const size of runs) await walkthrough(...size);
  await persistence();
  console.log(downloads, 'native CSV downloads checked');
} finally {
  await done();
}
