import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { auditInterface } from '../../../../skills/productive-ui/scripts/audit-interface.mjs';
import { enlargeText, restoreText } from '../../../../skills/productive-ui/scripts/text-enlargement.mjs';
import { measureWorkspace } from '../../../../skills/productive-ui/scripts/measure-workspace.mjs';

const app = 'docs/apps/recall';
const evidence = process.env.RECALL_EVIDENCE_DIR;
if (evidence) await mkdir(evidence, { recursive: true });
await mkdir('.artifacts/joint-iteration/recall-ci', { recursive: true });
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
  const readings=[];
  for (const [width,height] of [[1440,900],[390,844],[320,480]]) {
    await open(width,height);
    await click('sample');
    for(let i=0;i<3;i++){await click('reveal');await click('known');}
    await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
    await click('reveal');
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const before=await page.evaluate(async()=>{
      const el=document.querySelector('.meaning');
      const state={opacity:getComputedStyle(el).opacity,time:el.getAnimations()[0]?.currentTime};
      const result=await axe.run(document.body,{runOnly:['color-contrast']});
      return {state,violations:result.violations};
    });
    await page.locator('.meaning').evaluateAll(nodes=>Promise.all(nodes.flatMap(el=>el.getAnimations().map(a=>a.finished))));
    const after=await page.evaluate(async()=>{
      const el=document.querySelector('.meaning');
      const result=await axe.run(document.body,{runOnly:['color-contrast']});
      return {opacity:getComputedStyle(el).opacity,violations:result.violations};
    });
    readings.push({width,height,before,after});
    console.log(JSON.stringify(readings.at(-1)));
    await page.context().close();
  }
  const {writeFile}=await import('node:fs/promises');
  await writeFile('.artifacts/joint-iteration/recall-ci/motion-probe.json',JSON.stringify(readings,null,2));
} finally {
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
  await rm(temp,{recursive:true,force:true});
}
