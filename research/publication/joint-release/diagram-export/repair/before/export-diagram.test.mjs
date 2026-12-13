import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {chromium} from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const artifacts = path.join(root, '.artifacts');
await fs.mkdir(artifacts, {recursive: true});
const directory = await fs.mkdtemp(path.join(artifacts, 'export-diagram-'));
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="180" viewBox="0 0 480 180"><rect x="20" y="35" width="175" height="100" rx="12" fill="#e7eee8"/><path d="M210 85H280m-12-10 12 10-12 10" fill="none" stroke="#173c35" stroke-width="3"/><rect x="295" y="35" width="165" height="100" rx="12" fill="#f4e6cf"/><text x="108" y="91" text-anchor="middle" font-family="sans-serif" font-size="22">櫃檯</text><text x="378" y="91" text-anchor="middle" font-family="sans-serif" font-size="22">工作室</text></svg>';
const brand = 'body{background:rgb(240,244,248)}.event-message{letter-spacing:.2px}figcaption::before{content:"✓ "}';
const source = path.join(directory, 'source.svg');
const css = path.join(directory, 'brand.css');
await fs.writeFile(source, svg);
await fs.writeFile(css, brand);
const sequence = {
  participants: [{id: 'desk', description: '櫃檯'}, {id: 'workshop', description: '工作室'}],
  events: [{index: 0, kind: 'MESSAGE', native_record: {from: 'desk', to: 'workshop', message: '保留兩行\n完成交接'}}]
};
const cases = [];
for (const mode of ['native', 'rendered']) {
  const input = path.join(directory, mode + '.json');
  const output = path.join(directory, mode);
  const page = {index: 0, sequence, ...(mode === 'native' ? {native_svg: svg} : {rendered_svg: source})};
  await fs.writeFile(input, JSON.stringify({pages: [page]}));
  const stdout = execFileSync(process.execPath, [
    path.join(root, 'skills/productive-ui/scripts/export-diagram.mjs'), input,
    '--out', output, '--title', '交班流程', '--caption', '核對完成後，交給下一位。',
    '--audience', '櫃檯與工作室', '--width', '800', '--css', css, '--module-root', root
  ], {cwd: root, encoding: 'utf8'});
  await fs.writeFile(path.join(directory, mode + '.log'), stdout);
  const report = JSON.parse(stdout);
  assert.deepEqual(report.outputs, ['index.html', 'styles.css', 'diagram.svg', 'figure.png']);
  for (const file of [...report.outputs, 'delivery.json']) await fs.access(path.join(output, file));
  assert.equal(await fs.readFile(path.join(output, 'diagram.svg'), 'utf8'), svg);
  assert.ok((await fs.readFile(path.join(output, 'styles.css'), 'utf8')).endsWith(brand));
  cases.push({mode, output, report});
}

const browser = await chromium.launch({headless: true, args: ['--disable-gpu']});
try {
  for (const item of cases) {
    const page = await browser.newPage({viewport: {width: 800, height: 700}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(path.join(item.output, 'index.html')).href);
    await page.locator('.diagram-viewport img').evaluate(image => image.decode());
    assert.equal(await page.locator('style').count(), 0);
    assert.equal(await page.locator('link[rel="stylesheet"]').getAttribute('href'), 'styles.css');
    assert.equal(await page.locator('body').evaluate(body => getComputedStyle(body).backgroundColor), 'rgb(240, 244, 248)');
    assert.equal(await page.locator('h1').innerText(), '交班流程');
    assert.equal(await page.locator('.event-message').innerText(), '保留兩行\n完成交接');
    assert.equal((await page.locator('.event-route').innerText()).replace(/\s/g, ''), '櫃檯→工作室');
    assert.equal(await page.locator('.diagram-viewport img').evaluate(image => image.naturalWidth), 480);
    await page.setViewportSize({width: 320, height: 480});
    assert.equal(await page.locator('.event-order').isVisible(), true);
    assert.equal(await page.locator('.diagram-viewport').isVisible(), false);
    await page.screenshot({path: path.join(item.output, 'phone.png'), fullPage: true});
    await page.goto(pathToFileURL(path.join(item.output, 'figure.png')).href);
    assert.ok(await page.locator('img').evaluate(image => image.complete && image.naturalWidth > 0));
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
const result = {directory, cases: cases.map(item => ({mode: item.mode, outputs: item.report.outputs, result: 'passed'}))};
await fs.writeFile(path.join(directory, 'result.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
