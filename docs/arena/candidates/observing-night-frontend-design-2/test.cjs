const assert = require('node:assert/strict');
const {chromium} = require("playwright");
const {createServer} = require('node:http');
const fs = require('node:fs');
const server = createServer((req,res)=>{
  const file = req.url === '/' ? 'index.html' : req.url.slice(1);
  const mime = {html:'text/html', css:'text/css', svg:'image/svg+xml', js:'text/javascript',json:'application/json'}[file.split('.').pop()];
  if (!mime || file.includes('/')) return res.writeHead(404).end();
  res.writeHead(200,{'Content-Type':mime+'; charset=utf-8'}); res.end(fs.readFileSync(file));
});
const sizes = [[1440,900],[390,640],[320,480]];
const serve = async fn => {
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser = await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--disable-gpu']});
    const url = 'http://127.0.0.1:'+server.address().port;
    console.log(browser.version());
    for (const [width, height] of sizes) {
      const context = await browser.newContext({viewport:{width,height}, hasTouch:width<900, isMobile:width<900});
      const page = await context.newPage();
      page.setDefaultTimeout(3000);
      page.on('pageerror',err=>console.log('ERROR',err));
      await page.goto(url); await page.locator('li').first().waitFor();
      await fn({page,browser,context,url,width,height});
      await context.close();
    }
  } finally { if (browser) await browser.close(); server.close(); }
};

const fixture = JSON.parse(fs.readFileSync('night.json','utf8'));

// Run from the app folder with Node, Playwright and local Chrome.
serve(async ({page,browser,url,width,height}) => {
  const phone = width < 900;
  const select = selector => page.locator(selector);
  const row = id => 'li[data-id="' + id + '"]';
  const click = async selector => phone ? select(selector).tap() : select(selector).click();
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  const checkLayout = async () => {
    const metrics = await page.evaluate(() => {
      const dialog = document.querySelector('dialog[open]');
      return {
        width: document.documentElement.scrollWidth,
        dialogOverflow: dialog ? dialog.scrollWidth - dialog.clientWidth : 0,
        small: Array.from(document.querySelectorAll('button')).filter(button=>{
          const r = button.getBoundingClientRect();
          return r.width > 0 && (r.width<43.9 || r.height<43.9);
        }).map(b=>b.outerHTML.slice(0,75))
      };
    });
    assert.equal(metrics.width,width);
    assert.equal(metrics.dialogOverflow,0);
    assert.deepEqual(metrics.small,[]);
  };
  const visibleOrder = () => select('li .id').allTextContents();
  const expectNext = async id => {
    if (phone) assert.ok((await select('#mobile-next').innerText()).includes(id));
    else assert.equal(await select('li:has([data-state=next]) .id').innerText(),id);
  };
  const show = async id => {
    await click(row(id) + ' .select');
    await select('#notes').waitFor();
    assert.equal(await select('#catalog').innerText(),id);
    await checkLayout();
  };
  const close = async () => {
    if (phone) {
      await click('.close');
      await select('#sheet').waitFor({state:'hidden'});
    }
  };
  const download = async (p=page) => {
    const promise = p.waitForEvent('download');
    await p.locator('#download-night').click();
    const file = await promise;
    const contents = fs.readFileSync(await file.path());
    return {data:JSON.parse(contents), file:{name:file.suggestedFilename(), mimeType:'application/json', buffer:contents}};
  };
  const expected = structuredClone(fixture);
  const targets = expected.targets;
  const ids = () => targets.map(t=>t.id);
  assert.deepEqual((await download()).data, fixture);
  assert.deepEqual(await visibleOrder(),ids());
  await expectNext('M 45');
  await checkLayout();
  assert.ok(await select('#sample').isVisible());

  // Real touch and keyboard controls reorder the whole plan.
  const button = select(row('NGC 869')+' [data-move="-1"]');
  if (phone) await button.tap();
  else {
    await button.focus();
    await page.keyboard.press('Enter');
    assert.ok(await select(row('NGC 869')+' .select').evaluate(b=>b.matches(':focus-visible')));
  }
  targets.unshift(targets.splice(1,1)[0]);
  assert.deepEqual(await visibleOrder(),ids());
  await expectNext('NGC 869');
  await select(row('M 42')+' .select').press('Alt+ArrowUp');
  targets.splice(1,0,targets.splice(2,1)[0]);
  assert.deepEqual(await visibleOrder(),ids());

  // The two Double Cluster entries get different notes and statuses.
  await select('#search-input').fill('douBle');
  assert.deepEqual(await visibleOrder(),['NGC 869','NGC 884']);
  await show('NGC 884');
  const east = targets.find(t=>t.id==='NGC 884');
  const west = targets.find(t=>t.id==='NGC 869');
  assert.equal(await select('#notes').inputValue(),east.note);
  east.note = 'Red point\n\nnew line with  two spaces\n望遠鏡 🪐';
  await select('#notes').fill(east.note);
  await click('#skip-target');
  east.status = 'skipped';
  assert.match(await select('#jump').innerText(), /NGC 869/);
  await close();
  await show('NGC 869');
  assert.equal(await select('#notes').inputValue(),west.note);
  west.note = 'A\nB\n';
  await select('#notes').fill(west.note);
  await click('#observe');
  west.status = 'observed';
  assert.match(await select('#jump').innerText(), /M 42/);
  await close();
  await select('#search-input').fill('ngc884');
  assert.deepEqual(await visibleOrder(), ['NGC 884']);
  await click(row('NGC 884')+' [data-move="-1"]');
  targets.splice(3,0,targets.splice(4,1)[0]);
  assert.deepEqual((await download()).data,expected);
  await checkLayout();

  await page.reload();
  await select('#targets li').first().waitFor();
  assert.deepEqual(await visibleOrder(),ids());
  await expectNext('M 42');
  assert.deepEqual((await download()).data,expected);
  for (const target of [east,west]) {
    await show(target.id);
    assert.equal(await select('#notes').inputValue(),target.note);
    await click('#restore');
    target.status = 'planned';
    await close();
  }
  await expectNext('NGC 869');
  await show('NGC 869');
  await click('#skip-target');
  west.status='skipped';
  await click('#jump');
  assert.equal(await select('#catalog').innerText(),'M 42');
  await close();
  await expectNext('M 42');
  await select('#search-input').fill("orion'S");
  assert.deepEqual(await visibleOrder(),['M 42','M 43']);
  await show('M 43');
  const small = targets.find(t=>t.id==='M 43');
  small.note = 'Sample\nonly';
  await select('#notes').fill(small.note);
  await click('#observe');
  small.status = 'observed';
  await close();
  const transfer = await download();
  assert.deepEqual(transfer.data,expected);

  // File handoff to an empty context with its own storage.
  const other = await browser.newContext({viewport:{width:phone?1440:390,height:phone?900:640}});
  try {
    const received = await other.newPage();
    received.setDefaultTimeout(3000);
    received.on('pageerror', err => errors.push(err.message));
    await received.goto(url);
    await received.locator('li').first().waitFor();
    const upload = async file => {
      const chooser = received.waitForEvent('filechooser');
      await received.locator('#open').click();
      await (await chooser).setFiles(file);
    };
    await upload(transfer.file);
    assert.equal(await received.locator('#import').evaluate(el=>el.scrollWidth-el.clientWidth),0);
    await received.locator('[value=cancel]').click();
    assert.deepEqual((await download(received)).data,fixture);
    await upload(transfer.file);
    await received.locator('[value=open]').click();
    await received.locator('li[data-id="M 43"] [data-state=observed]').waitFor();
    assert.deepEqual((await download(received)).data,expected);
    await received.reload();
    assert.deepEqual((await download(received)).data,expected);
    await upload({...transfer.file,buffer:Buffer.from('{"targets":[]}')});
    await received.locator('#error').waitFor();
    assert.deepEqual((await download(received)).data,expected);
    const withExtras = structuredClone(expected);
    withExtras.shift = 'Second group';
    withExtras.targets[2].extra = {tags:['club']};
    await upload({...transfer.file,buffer:Buffer.from(JSON.stringify(withExtras))});
    await received.locator('[value=open]').click();
    await received.locator('#import').waitFor({state:'hidden'});
    await received.waitForFunction(() => JSON.parse(localStorage.getItem('hollow-ridge.observing-night.v1')).shift === 'Second group');
    assert.deepEqual((await download(received)).data, withExtras);
  } finally { await other.close(); }

  await select('#search-input').fill('No such star');
  assert.ok(await select('#empty').isVisible());
  await click('#show-all');
  assert.deepEqual(await visibleOrder(),ids());
  for (const target of targets.filter(t=>t.status==='planned')) {
    await show(target.id);
    await click('#observe');
    target.status = 'observed';
    await close();
  }
  assert.equal(await select('li [data-state=next]').count(),0);
  assert.ok(await select(phone ? '#mobile-next' : '#complete').isVisible());
  assert.deepEqual((await download()).data,expected);
  await page.reload();
  await show('M 43');
  await click('#restore');
  await close();
  await expectNext('M 43');
  await checkLayout();
  assert.deepEqual(errors,[]);
  console.log(width + ' x ' + height + ' passed, including reload, correction, full export and separate-context import');
});
