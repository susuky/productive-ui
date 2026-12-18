#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const root = path.resolve('docs');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

const server = http.createServer((req, res) => {
  let reqPath = (req.url || '/').split('?')[0];
  if (reqPath.endsWith('/')) reqPath += 'index.html';
  const filePath = path.join(root, reqPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/apps/tolerance-bench/`;
const browser = await chromium.launch();

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => pageErrors.push(String(e)));

  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(200);

  // Discoverability & fallback checks
  assert.ok(await page.locator('script[type="application/ld+json"]').count() > 0, 'JSON-LD required');
  assert.ok(await page.locator('noscript').count() > 0, '<noscript> required');

  // WCAG / axe-core check
  const axe = await new AxeBuilder({ page }).analyze();
  assert.equal(axe.violations.length, 0, `axe violations: ${JSON.stringify(axe.violations.map(v => v.id))}`);

  // Responsive & 200% zoom zero horizontal overflow
  for (const [label, vp] of [
    ['1440', { width: 1440, height: 900 }],
    ['390', { width: 390, height: 844 }],
    ['320', { width: 320, height: 568 }],
  ]) {
    await page.setViewportSize(vp);
    await page.waitForTimeout(120);
    const ox = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
    assert.equal(ox, 0, `overflow at ${label}: ${ox}`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
  await page.waitForTimeout(120);
  const oxZoom = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth));
  assert.equal(oxZoom, 0, `overflow at 200% zoom: ${oxZoom}`);
  await page.evaluate(() => { document.documentElement.style.fontSize = ''; });
  await page.waitForTimeout(120);

  // Zero-CLS multi-select check (document-relative Y)
  const getDocY = () => page.evaluate(() => {
    const el = document.querySelector('#diagram-svg, svg');
    return el ? el.getBoundingClientRect().top + window.scrollY : null;
  });
  const yBefore = await getDocY();
  const cbs = page.locator('tbody input[type="checkbox"]');
  await cbs.nth(0).check();
  await cbs.nth(1).check();
  await page.waitForTimeout(120);
  const yAfter = await getDocY();
  assert.ok(Math.abs(yAfter - yBefore) <= 1, `deltaCanvasY exceeded 1px: ${yBefore} -> ${yAfter}`);

  // Dirty-field-set batch edit isolation + 1-step Undo/Redo
  const readRows = () => page.evaluate(() =>
    Array.from(document.querySelectorAll('tbody tr')).slice(0, 2).map((r) =>
      Array.from(r.querySelectorAll('td')).map((td) => td.textContent.trim())
    )
  );
  const beforeRows = await readRows();
  await page.locator('#edit-distribution').selectOption('uniform');
  const applyBtn = page.locator('button:has-text("Apply")').first();
  if (await applyBtn.count() > 0 && await applyBtn.isVisible()) await applyBtn.click();
  await page.waitForTimeout(120);
  const afterRows = await readRows();
  assert.notEqual(JSON.stringify(beforeRows), JSON.stringify(afterRows), 'batch edit should mutate selected rows');
  assert.equal(beforeRows[0][2], afterRows[0][2], 'row 0 untouched nominal must be preserved');
  assert.equal(beforeRows[1][2], afterRows[1][2], 'row 1 untouched nominal must be preserved');

  await page.locator('#btn-undo').click();
  await page.waitForTimeout(120);
  assert.equal(JSON.stringify(await readRows()), JSON.stringify(beforeRows), '1-step undo must restore rows');

  await page.locator('#btn-redo').click();
  await page.waitForTimeout(120);
  assert.equal(JSON.stringify(await readRows()), JSON.stringify(afterRows), '1-step redo must reapply rows');

  // Keyboard ArrowDown + Escape
  await page.locator('tbody tr').nth(0).click();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  assert.equal(await page.locator('tbody input[type="checkbox"]:checked').count(), 0, 'Escape must clear selection');

  assert.equal(consoleErrors.length, 0, `console errors: ${consoleErrors.join('; ')}`);
  assert.equal(pageErrors.length, 0, `page errors: ${pageErrors.join('; ')}`);

  console.log('TOLERANCE_BENCH_VERIFY_PASS', JSON.stringify({
    axeViolations: 0,
    deltaCanvasY: Math.abs(yAfter - yBefore),
    overflows: { '1440': 0, '390': 0, '320': 0, zoom200: 0 },
    dirtyBatchIsolation: true,
    undoRedo: true,
    keyboardNav: true,
  }));
} finally {
  await browser.close();
  server.close();
}
