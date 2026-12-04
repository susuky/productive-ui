#!/usr/bin/env node
/* Replay the acceptance action journal against the isolated synthetic baseline.
 * Run: node docs/reviews/v08/acceptance-1/replay.cjs [output-directory]
 * Atlas/Kanso use the supplied synthetic fixture and private runtime setup.
 * Queue/MEND browser contexts start with their local seed.
 * The journal preserves exploratory selector errors and their later corrections.
 * Output goes to a separate replay directory; original review evidence is retained.
 */
const path = require('node:path');
globalThis.fs = require('node:fs');
const { chromium } = require(path.resolve(__dirname, '../../../../node_modules/playwright'));
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const root = path.resolve(__dirname, '../../../..');
globalThis.out = path.resolve(process.argv[2] || path.join(root, '.artifacts/v08/acceptance-1-replay'));
fs.mkdirSync(out, { recursive: true });
globalThis.snap = async name => {
  await p.screenshot({ path: path.join(out, name + '.jpg'), quality: 88 });
  const result = {
    name, url: p.url(), text: await p.locator('body').innerText(),
    controls: await p.locator('input,select,textarea,button,[role=button],[contenteditable=true]')
      .evaluateAll(es => es.filter(e => e.getBoundingClientRect().width && e.getBoundingClientRect().height)
        .map(e => ({ tag: e.tagName, role: e.getAttribute('role'), type: e.type,
          text: e.innerText?.slice(0, 120), label: e.getAttribute('aria-label'),
          id: e.id, placeholder: e.placeholder, value: e.value,
          options: e.options ? [...e.options].map(o => ({text:o.text, value:o.value})) : undefined }))),
    overflow: await p.evaluate(() => ({w:innerWidth, scrollW:document.documentElement.scrollWidth,
      h:innerHeight, scrollH:document.documentElement.scrollHeight}))
  };
  fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(result, null, 2));
  return result;
};
(async () => {
  globalThis.browser = await chromium.launch({
    headless: true, executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox']
  });
  globalThis.ctx = await browser.newContext({
    viewport: {width:1440, height:900}, acceptDownloads:true
  });
  globalThis.p = await ctx.newPage();
  const journal = fs.readFileSync(path.join(__dirname, 'replay.jsonl'), 'utf8')
    .trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
  const results = [];
  try {
    for (const step of journal) {
      if (step.id === 'review-browser-close') continue;
      try {
        const value = await new AsyncFunction(step.code)();
        results.push({id:step.id, value});
        console.log('completed', step.id);
      } catch (error) {
        results.push({id:step.id, error:error.message});
        console.log('recorded error', step.id, error.message.split('\n')[0]);
      }
      fs.writeFileSync(path.join(out, 'replay-results.json'), JSON.stringify(results, null, 2));
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
