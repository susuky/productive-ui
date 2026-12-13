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
const diagram = width => `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="180" viewBox="0 0 ${width} 180">
  <rect x="20" y="35" width="175" height="100" rx="12" fill="#e7eee8"/>
  <path d="M210 85H${width - 200}m-12-10 12 10-12 10" fill="none" stroke="#173c35" stroke-width="3"/>
  <rect x="${width - 185}" y="35" width="165" height="100" rx="12" fill="#f4e6cf"/>
  <text x="108" y="91" text-anchor="middle" font-family="sans-serif" font-size="22">櫃檯</text>
  <text x="${width - 102}" y="91" text-anchor="middle" font-family="sans-serif" font-size="22">工作室</text>
</svg>`;
const brand = 'body{background:rgb(240,244,248)}.event-message{letter-spacing:.2px}figcaption::before{content:"✓ "}';
const source = path.join(directory, 'source.svg');
const css = path.join(directory, 'brand.css');
await fs.writeFile(source, diagram(1180));
await fs.writeFile(css, brand);
const sequence = {
  participants: [{id: 'desk', description: '櫃檯'}, {id: 'workshop', description: '工作室'}],
  events: [{index: 0, kind: 'MESSAGE', native_record: {from: 'desk', to: 'workshop', message: '保留兩行\n完成交接'}}]
};
function exportDiagram(input, output, width, brandPath) {
  return execFileSync(process.execPath, [
    path.join(root, 'skills/productive-ui/scripts/export-diagram.mjs'), input,
    '--out', output, '--title', '交班流程', '--caption', '核對完成後，交給下一位。',
    '--audience', '櫃檯與工作室', '--width', String(width), '--css', brandPath, '--module-root', root
  ], {cwd: root, encoding: 'utf8'});
}

const cases = [];
for (const [mode, width, svgWidth] of [['native', 800, 480], ['rendered', 1000, 1180]]) {
  const input = path.join(directory, mode + '.json');
  const output = path.join(directory, mode);
  const svg = diagram(svgWidth);
  const page = {index: 0, sequence, ...(mode === 'native' ? {native_svg: svg} : {rendered_svg: source})};
  await fs.writeFile(input, JSON.stringify({pages: [page]}));
  const stdout = exportDiagram(input, output, width, css);
  await fs.writeFile(path.join(directory, mode + '.log'), stdout);
  const report = JSON.parse(stdout);
  assert.deepEqual(report.outputs, ['index.html', 'styles.css', 'diagram.svg', 'figure.png']);
  for (const file of [...report.outputs, 'delivery.json']) await fs.access(path.join(output, file));
  assert.equal(await fs.readFile(path.join(output, 'diagram.svg'), 'utf8'), svg);
  assert.ok((await fs.readFile(path.join(output, 'styles.css'), 'utf8')).endsWith(brand));
  cases.push({mode, output, report, width, svgWidth});
}

const browser = await chromium.launch({headless: true, args: ['--disable-gpu']});
try {
  for (const item of cases) {
    const page = await browser.newPage({viewport: {width: item.width, height: 700}});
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
    assert.equal(await page.locator('.diagram-viewport img').evaluate(image => image.naturalWidth), item.svgWidth);
    if (item.svgWidth > item.width) {
      // Keep the original horizontally scrollable in HTML. Check both ends and the arrowhead in the PNG itself.
      const viewport = page.locator('.diagram-viewport');
      assert.equal(await viewport.evaluate(el => el.scrollWidth), item.svgWidth);
      const box = await viewport.boundingBox();
      const png = await fs.readFile(path.join(item.output, 'figure.png'), 'base64');
      const colors = await page.evaluate(async ({png, box, svgWidth}) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + png;
        await image.decode();
        const context = document.createElement('canvas').getContext('2d');
        const scale = box.width / svgWidth;
        return [[40, 55], [974, 80], [1100, 55]].map(([x, y]) => {
          context.drawImage(image, Math.floor(2 * (box.x + x * scale)), Math.floor(2 * (box.y + y * scale)), 1, 1, 0, 0, 1, 1);
          return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
        });
      }, {png, box, svgWidth: item.svgWidth});
      assert.deepEqual(colors, [[231, 238, 232], [23, 60, 53], [244, 230, 207]]);
    }
    await page.setViewportSize({width: 320, height: 480});
    assert.equal(await page.locator('.event-order').isVisible(), true);
    assert.equal(await page.locator('.diagram-viewport').isVisible(), false);
    await page.screenshot({path: path.join(item.output, 'phone.png'), fullPage: true});
    await page.goto(pathToFileURL(path.join(item.output, 'figure.png')).href);
    assert.equal(await page.locator('img').evaluate(image => image.naturalWidth), 2 * item.width);
    assert.deepEqual(errors, []);
    await page.close();
  }

  const output = path.join(directory, 'repeat');
  const brandPath = path.join(output, 'styles.css');
  await fs.mkdir(output);
  await fs.writeFile(brandPath, brand);
  for (const width of [1000, 1280]) {
    const report = JSON.parse(exportDiagram(path.join(directory, 'native.json'), output, width, brandPath));
    assert.equal(await fs.readFile(brandPath, 'utf8'), brand);
    assert.deepEqual(JSON.parse(await fs.readFile(path.join(output, 'delivery.json'), 'utf8')), report);
    const page = await browser.newPage({viewport: {width, height: 700}});
    await page.goto(pathToFileURL(path.join(output, 'index.html')).href);
    const stylesheet = await page.locator('link[rel="stylesheet"]').getAttribute('href');
    assert.equal(stylesheet, 'diagram.css');
    assert.deepEqual(report.outputs, ['index.html', stylesheet, 'diagram.svg', 'figure.png']);
    assert.ok((await fs.readFile(path.join(output, stylesheet), 'utf8')).endsWith(brand));
    assert.equal((await page.locator('main').boundingBox()).width, width);
    assert.equal(await page.locator('body').evaluate(body => getComputedStyle(body).backgroundColor), 'rgb(240, 244, 248)');
    await page.close();
    cases.push({mode: 'repeat-' + width, report});
  }
} finally {
  await browser.close();
}
const result = {directory, cases: cases.map(item => ({mode: item.mode, outputs: item.report.outputs, result: 'passed'}))};
await fs.writeFile(path.join(directory, 'result.json'), JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
