import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {writeFile} from 'node:fs/promises';
import {enlargeText, observeEnlargedText, restoreText} from './text-enlargement.mjs';

const requireProject = createRequire(resolve('package.json'));
const {chromium} = requireProject('playwright');
const browser = await chromium.launch({headless: true});
const page = await browser.newPage();
const observations = [];
try {
  await page.setContent(`<!doctype html><html><head><style>
    html{font-size:16px;line-height:24px}body{font-size:1rem}
    .parent{font-size:20px;line-height:30px}.nested{font-size:.75em;line-height:22.5px}
    .normal{font-size:14px;line-height:normal}.panel{font-size:1.1rem}
    .rail{width:12rem;font-size:20px;line-height:30px}
  </style></head><body><div class="parent"><span class="nested">Nested text｜巢狀文字</span></div>
    <nav class="rail">Long navigation label</nav><p class="normal">Original normal line height</p><select><option>Native select</option></select>
    <input type="checkbox" checked><input type="number" value="12"><button id="rerender">Open details</button>
    <svg id="vector-icon" style="font-size:12px;line-height:18px" width="1em" height="1em"><defs><linearGradient id="vector-gradient"><stop offset="0"/></linearGradient></defs><text id="vector-label" style="font-size:10px">Read</text></svg><div id="dynamic"><p>Existing panel</p></div><div contenteditable="true">Authored text</div>
    <script>
      window.editorStyleMutations=0;
      new MutationObserver(records=>window.editorStyleMutations+=records.length)
        .observe(document.querySelector('[contenteditable]'),{attributes:true,subtree:true});
      document.querySelector('#rerender').onclick=()=>{
        document.querySelector('#dynamic').innerHTML='<section class="panel"><h2>Reopened panel</h2><p>New content</p></section>';
      };
    </script></body></html>`);
  const originalRailWidth = await page.locator('.rail').evaluate(el => el.getBoundingClientRect().width);
  const initial = await page.evaluate(enlargeText, 2); observations.push(initial);
  assert.equal(await page.locator('.rail').evaluate(el => el.getBoundingClientRect().width), originalRailWidth * 2);
  assert.equal(initial.includesHTML, true);
  assert.equal(initial.elementCount, await page.evaluate(() => document.querySelectorAll('*').length));
  assert.equal(initial.complete, true);
  assert.equal(initial.settled, true);
  const html = initial.measurements.find(e => e.tag === 'html');
  assert.equal(html.original.fontSize, '16px'); assert.equal(html.requested.fontSize, 32); assert.equal(html.actual.fontSize, '32px');
  assert.equal(html.original.lineHeight, '24px'); assert.equal(html.actual.lineHeight, '48px');
  const nested = initial.measurements.find(e => e.classes === 'nested');
  assert.equal(nested.original.fontSize, '15px'); assert.equal(nested.actual.fontSize, '30px');
  const normal = initial.measurements.find(e => e.classes === 'normal');
  assert.equal(normal.original.lineHeight, 'normal'); assert.equal(normal.requested.lineHeight, null); assert.equal(normal.actual.lineHeight, 'normal');
  assert.equal(initial.appearanceMismatchCount, 0);
  assert.equal(initial.measurements.find(e => e.id === 'vector-icon').actual.fontSize, '24px');
  assert.equal(initial.measurements.find(e => e.id === 'vector-label').actual.fontSize, '20px');
  assert.ok(initial.measurements.some(e => e.id === 'vector-gradient' && e.fontMatches));
  assert.equal(await page.evaluate(() => window.editorStyleMutations), 0);
  await page.locator('#rerender').click();
  const post = await page.evaluate(observeEnlargedText, 'actual-panel-replacement'); observations.push(post);
  assert.equal(post.addedCount, 3); assert.equal(post.disconnectedCount, 1); assert.equal(post.complete, false);
  assert.ok(post.added.every(e => e.original === null && e.requested === null));
  const recaptured = await page.evaluate(enlargeText, 2); observations.push(recaptured);
  assert.equal(recaptured.complete, true); assert.equal(recaptured.addedCount, 0);
  assert.equal(recaptured.appearanceMismatchCount, 0);
  await page.locator('.normal').evaluate(element => element.remove());
  const removed = await page.evaluate(observeEnlargedText, 'actual-node-removal'); observations.push(removed);
  assert.equal(removed.addedCount, 0); assert.equal(removed.disconnectedCount, 1);
  if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify({stage: 'removed-node-observation', observations}, null, 2) + '\n');
  assert.equal(removed.complete, false);
  await page.evaluate(restoreText);
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), '16px');
  assert.equal(await page.evaluate(() => window.editorStyleMutations), 0);
  const fixedRoot = await page.evaluate(enlargeText, {factor: 2, includeRoot: false}); observations.push(fixedRoot);
  assert.equal(fixedRoot.includesHTML, false); assert.equal(fixedRoot.complete, true);
  assert.deepEqual(fixedRoot.rootFontSize, {original: '16px', actual: '16px'});
  assert.equal(fixedRoot.addedCount, 0);
  assert.equal(await page.locator('.rail').evaluate(el => el.getBoundingClientRect().width), originalRailWidth);
  const rail = fixedRoot.measurements.find(e => e.classes === 'rail');
  assert.equal(rail.actual.fontSize, '40px'); assert.equal(rail.actual.lineHeight, '60px');
  assert.equal(await page.evaluate(() => window.editorStyleMutations), 0);
  await page.evaluate(restoreText);
  if (process.argv[2]) await writeFile(process.argv[2], JSON.stringify({passed: true, observations}, null, 2) + '\n');
  console.log(JSON.stringify({passed: true, initialElements: initial.elementCount, postAdded: post.addedCount, postDisconnected: post.disconnectedCount, recapturedElements: recaptured.elementCount}));
} finally {
  await browser.close();
}
