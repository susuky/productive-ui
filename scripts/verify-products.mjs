import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { access, readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, extname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { cases } from '../docs/cases/product-data.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docs = resolve(root, process.env.PRODUCT_CASE_DOCS || 'docs');
const archiveRevision = process.env.PRODUCT_CASE_ARCHIVE_REVISION;
const output = resolve(root, process.env.PRODUCT_CASE_REPORT_DIR || '.artifacts/case-viewer-review');
const results = { cases: [], viewports: [], checks: [], pageErrors: [] };
let server, browser, baseURL = process.env.BASE_URL;
if (!baseURL) {
  const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.md': 'text/plain', '.patch': 'text/plain' };
  server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const target = resolve(docs, '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''));
      if (relative(docs, target).startsWith('..' + sep)) { res.writeHead(403); res.end(); return; }
      const data = await readFile(target);
      res.writeHead(200, { 'Content-Type': mime[extname(target)] || 'application/octet-stream' });
      res.end(data);
    } catch { res.writeHead(404); res.end('Not found'); }
  });
  await new Promise((accept, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', accept); });
  baseURL = 'http://127.0.0.1:' + server.address().port + '/';
}
baseURL = baseURL.replace(/\/?$/, '/');
const url = (query = '') => new URL('cases/' + query, baseURL).href;
const reportUrl = (report) => report.startsWith('https://') ? report : 'https://github.com/susuky/productive-ui/blob/main/docs/cases/' + report;
async function repositoryEvidence(href) {
  const match = href.match(/^https:\/\/github\.com\/susuky\/productive-ui\/(blob|tree)\/([^/]+)\/(.+)$/);
  assert.ok(match, href);
  const [, kind, revision, path] = match;
  const file = decodeURIComponent(path.split(/[?#]/, 1)[0]).replace(/\/$/, '');
  if (revision === 'main') {
    await access(resolve(root, file));
    return;
  }
  // Historical cases live in the original Git revision. Local full clones
  // verify the original object; shallow CI clones request the published path.
  try {
    execFileSync('git', ['cat-file', '-e', revision + '^{commit}'], { cwd: root, stdio: 'ignore' });
  } catch {
    const response = await fetch(kind === 'blob'
      ? 'https://raw.githubusercontent.com/susuky/productive-ui/' + revision + '/' + file
      : href);
    assert.ok(response.ok, href);
    await response.body?.cancel();
    return;
  }
  const type = execFileSync('git', ['cat-file', '-t', revision + ':' + file], { cwd: root, encoding: 'utf8' }).trim();
  assert.equal(type, kind === 'blob' ? 'blob' : 'tree', href);
}

async function ready(page) {
  await page.locator('#product-select option').first().waitFor({ state: 'attached' });
  await page.waitForFunction(() => ['before-image', 'after-image'].every((id) => {
    const img = document.getElementById(id); return img && img.complete && img.naturalWidth > 0;
  }));
  await page.evaluate(() => document.fonts.ready);
}
async function assertMode(page, mode) {
  const active = page.locator('.product-modes button[aria-pressed="true"]');
  assert.equal(await active.count(), 1);
  assert.equal(await active.getAttribute('data-mode'), mode);
  for (const phase of ['before', 'after']) assert.equal(await page.locator('figure[data-phase="' + phase + '"]').isVisible(), mode === 'compare' || mode === phase);
}
function expectedPublication(product, view) {
  for (const publication of [product.currentPublication, ...(product.publicationHistory || [])]) {
    if (publication?.viewIds.includes(view.id)) return { ...product, ...publication };
  }
  return product;
}
async function selected(page, product, view) {
  await ready(page);
  assert.equal(await page.locator('#product-select').inputValue(), product.id);
  assert.equal(await page.locator('#view-select').inputValue(), view.id);
  assert.equal(await page.locator('#product-title').textContent(), product.title);
  const publication = expectedPublication(product, view);
  assert.equal(await page.locator('#product-task').textContent(), publication.task);
  assert.equal(await page.locator('#review-verdict').textContent(), publication.review);
  assert.equal(await page.locator('#report-link').getAttribute('href'), reportUrl(publication.report));
  const images = await page.locator('#product-shots img').evaluateAll((nodes) => nodes.map((img) => ({
    src: new URL(img.currentSrc).pathname, url: img.currentSrc, width: img.naturalWidth, height: img.naturalHeight, alt: img.alt
  })));
  for (let i = 0; i < images.length; i++) {
    const expected=view[i===0?'before':'after']||'products/'+product.id+'/'+(i===0?'before':'after')+'-'+view.id+'.png';
    const expectedURL = archiveRevision && expected.startsWith('products/')
      ? new URL('https://raw.githubusercontent.com/susuky/productive-ui/' + archiveRevision + '/docs/cases/' + expected)
      : new URL(expected, url());
    assert.equal(images[i].url, expectedURL.href, product.id + ' / ' + view.id + ' image URL');
    const dimensions = view[(i === 0 ? 'before' : 'after') + 'Dimensions'] || view;
    assert.deepEqual([images[i].width, images[i].height], [dimensions.width, dimensions.height]);
    assert.ok(images[i].alt.includes(product.title));
  }
  return images;
}

try {
  for (const [id, release, report] of [
    ['atlas', 'actual-refinement-396', '../reviews/v08/actual-refinement-396/README.md'],
    ['kanso', 'skill-cold-400', '../reviews/v08/skill-cold-400/PORTABLE.md']
  ]) {
    const publication = cases.find(product => product.id === id).publicationHistory.find(item => item.release === release);
    assert.equal(publication.report, 'https://github.com/susuky/productive-ui/blob/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/docs/' + report.replace(/^\.\.\//, ''), id + ' historical source report');
    await repositoryEvidence(publication.report);
  }
  await mkdir(output, { recursive: true });
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true });
  results.browser = browser.version();
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', (error) => results.pageErrors.push(error.message));
  await page.goto(url()); await ready(page);
  assert.equal(await page.locator('#product-select option').count(), cases.length);

  for (const product of cases) {
    await page.getByRole('combobox', { name: 'Product', exact: true }).selectOption(product.id);
    assert.equal(await page.locator('#view-select option').count(), product.views.length);
    const record = { id: product.id, views: [], evidence: [] };
    for (const view of product.views) {
      await page.getByRole('combobox', { name: 'Viewport and task', exact: true }).selectOption(view.id);
      const images = await selected(page, product, view);
      for (const mode of ['before', 'compare', 'after']) {
        await page.locator('.product-modes').getByRole('button', { name: mode[0].toUpperCase() + mode.slice(1), exact: true }).click();
        await assertMode(page, mode);
        const params = new URL(page.url()).searchParams;
        assert.equal(params.get('case'), product.id); assert.equal(params.get('view'), view.id); assert.equal(params.get('mode'), mode);
      }
      await page.reload(); await selected(page, product, view); await assertMode(page, 'after');
      record.views.push({ id: view.id, images });
    }
    await page.locator('.product-method summary').click();
    const lastView = product.views.at(-1);
    const publication = expectedPublication(product, lastView);
    const links = await page.locator('#evidence-links a').evaluateAll((nodes) => nodes.map((a) => ({ label: a.textContent, href: a.href })));
    assert.deepEqual(links, publication.evidence.map(({ label, href }) => ({ label, href: new URL(href, url()).href })));
    for (const item of links) {
      if (new URL(item.href).origin === new URL(baseURL).origin) {
        const response = await page.request.get(item.href);
        assert.equal(response.status(), 200, item.href); assert.ok((await response.body()).length > 0);
        record.evidence.push({ label: item.label, href: item.href, status: response.status() });
      } else {
        await repositoryEvidence(item.href);
        record.evidence.push({ label: item.label, href: item.href, source: 'repository' });
      }
    }
    if (publication.report.startsWith('https://')) await repositoryEvidence(publication.report);
    else await access(resolve(docs, 'cases', publication.report));
    assert.equal(await page.locator('#report-link').getAttribute('href'), reportUrl(publication.report));
    results.cases.push(record);
    await page.locator('.product-method summary').click();
  }
  results.checks.push('Every product/view has matching image dimensions; visible controls and reload preserve case/view/mode; reports and evidence resolve.');

  for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }, { width: 320, height: 568 }]) {
    await page.setViewportSize(viewport);
    for (const product of cases) {
      await page.goto(url('?case=' + product.id + '&view=' + product.views[0].id + '&mode=compare')); await ready(page);
      const geometry = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
      assert.ok(geometry.document <= geometry.viewport + 1 && geometry.body <= geometry.viewport + 1, JSON.stringify(geometry));
      const targets = await page.locator('#product-select, #view-select, .product-modes button').evaluateAll((nodes) => nodes.map((el) => {
        const r = el.getBoundingClientRect(); return { name: el.id || el.textContent, width: r.width, height: r.height };
      }));
      if (viewport.width < 600) for (const target of targets) assert.ok(target.height >= 44 && target.width >= 44, 'Touch control too small: ' + JSON.stringify(target));
      results.viewports.push({ ...viewport, case: product.id, geometry, targets });
      await page.screenshot({ path: resolve(output, product.id + '-' + viewport.width + '.png') });
    }
  }
  results.checks.push('All case defaults fit 1440, 390, and 320 px without horizontal overflow.');

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(url('?case=missing&view=missing&mode=missing'));
  await selected(page, cases[0], cases[0].views.find(view=>view.id===(cases[0].currentPublication?.defaultViews?.desktop||cases[0].defaultViews?.desktop||'desktop'))||cases[0].views[0]); await assertMode(page, 'after');
  results.checks.push('Invalid case/view/mode opens the first product at the matching viewport in After mode.');

  await page.setViewportSize({width:390,height:844});
  await page.goto(url());await ready(page);
  assert.equal(await page.locator('#view-select').inputValue(),cases[0].currentPublication?.defaultViews?.phone||cases[0].defaultViews?.phone||'phone');
  assert.ok(Number(await page.locator('#after-image').getAttribute('width'))<600);
  await assertMode(page,'after');
  await page.getByRole('button',{name:'Compare',exact:true}).click();
  const divider=page.getByRole('slider',{name:/Comparison divider/});
  await divider.focus();await page.keyboard.press('Home');
  assert.equal(await divider.inputValue(),'0');
  await page.keyboard.press('End');assert.equal(await divider.inputValue(),'100');
  const capture=await page.locator('figure[data-phase="after"]').evaluate(el=>getComputedStyle(el).clipPath);
  assert.ok(capture.includes('100%'));
  await page.keyboard.press('Home');await page.keyboard.press('ArrowRight');
  assert.equal(await divider.inputValue(),'1');
  await page.getByRole('button',{name:'After',exact:true}).click();
  assert.equal(await divider.isVisible(),false);
  await page.getByRole('button',{name:'Compare',exact:true}).click();
  assert.equal(await divider.inputValue(),'50');
  assert.equal(await divider.getAttribute('aria-valuetext'),'50 percent before, 50 percent after');
  results.checks.push('Phone entry uses a phone capture; keyboard Home, End and arrows update the divider; returning from After resets its value and spoken-value attribute together.');
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(url()); await ready(page);
  for (let step = 0; step < 30; step++) {
    if (await page.evaluate(() => document.activeElement?.id === 'product-select')) break;
    await page.keyboard.press('Tab');
  }
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'product-select');
  await page.keyboard.press('End');
  const last = cases[cases.length - 1];
  assert.equal(await page.locator('#product-select').inputValue(), last.id);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'view-select');
  await page.keyboard.press('Home');
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await assertMode(page, 'before');
  await page.keyboard.press('Tab'); await page.keyboard.press('Space'); await assertMode(page, 'compare');
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await assertMode(page, 'after');
  await page.reload(); await selected(page, last, last.views[0]); await assertMode(page, 'after');
  results.checks.push('Keyboard reaches selectors and all modes; native selection, Enter/Space, and reload work.');
  assert.deepEqual(results.pageErrors, []);
  results.status = 'passed';
  console.log(JSON.stringify({ status: results.status, products: cases.length, views: results.cases.reduce((n, x) => n + x.views.length, 0), checks: results.checks }));
} catch (error) {
  results.status = 'failed'; results.failure = error.stack || String(error);
  console.error(results.failure); process.exitCode = 1;
} finally {
  await writeFile(resolve(output, 'results.json'), JSON.stringify(results, null, 2) + '\n');
  if (!process.env.VERIFY_OUTPUT_DIR) await writeFile(resolve(docs, 'cases/product-checks.json'), JSON.stringify(results, null, 2) + '\n');
  await browser?.close();
  if (server) await new Promise((accept) => server.close(accept));
}
