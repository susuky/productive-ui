// Run with Node from this repository. An optional argument saves the actual browser download.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../../../arena/fourth-cohort/bakery-pickup/', import.meta.url));
const types = { 'index.html':'text/html', 'app.js':'text/javascript', 'orders.json':'application/json' };
const server = createServer(async (request, response) => {
  const name = request.url.slice(1) || 'index.html';
  if (!Object.hasOwn(types, name)) return response.writeHead(404).end();
  const file = await readFile(resolve(root, name));
  response.writeHead(200, {'Content-Type':types[name]+'; charset=utf-8'}).end(file);
});

function outstanding(data) {
  return Object.fromEntries(data.products.map(({sku}) => {
    const lines = data.orders.flatMap(order => order.lines).filter(line => line.sku === sku);
    return [sku, lines.reduce((n, line) => n + line.ordered - line.collected, 0)];
  }));
}

const browser = await chromium.launch({channel:'chrome', headless:true});
try {
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const viewport = {width:320, height:480};
  const page = await browser.newPage({viewport, isMobile:true, hasTouch:true, acceptDownloads:true});
  page.setDefaultTimeout(5000);
  const result = {at:new Date().toISOString(), browser:browser.version(), viewport, errors:[]};
  page.on('pageerror', error => result.errors.push(error.message));
  await page.goto('http://127.0.0.1:' + server.address().port + '/');
  const search = page.getByRole('searchbox', {name:'Search orders'});
  const filter = page.getByRole('combobox', {name:'Status'});
  const action = name => page.getByRole('button', {name,exact:true});
  const rows = () => page.getByRole('heading', {level:2}).allInnerTexts();
  await action('Collect CR-102').waitFor();
  const initial = JSON.parse(await readFile(resolve(root, 'orders.json'), 'utf8'));
  result.start = {orders:await rows(), totals:outstanding(initial)};
  await search.fill('Alex Chen');
  result.sharedName = await rows();
  await search.fill('CR-102');
  await filter.selectOption({label:'Outstanding'});
  result.before = await rows();
  await action('Collect CR-102').tap();
  result.after = await page.getByRole('status').innerText();
  await page.reload();
  await action('Collect CR-103').waitFor();
  await filter.selectOption({label:'Collected'});
  result.afterReload = await rows();
  await search.fill('Kim');
  result.visibleAtDownload = await rows();
  const [download] = await Promise.all([
    page.waitForEvent('download'), action('Download all orders').press('Enter')
  ]);
  if (process.argv[2]) await download.saveAs(process.argv[2]);
  const batch = JSON.parse(await readFile(await download.path(), 'utf8'));
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('crumb_pickup_v1')));
  result.stored = {batchId:saved.batchId, orders:saved.orders.length, lines:saved.orders[1].lines};
  result.file = {
    name:download.suggestedFilename(), orders:batch.orders.map(order => order.id),
    lines:batch.orders[1].lines, totals:outstanding(batch)
  };
  result.scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
  server.close();
}

