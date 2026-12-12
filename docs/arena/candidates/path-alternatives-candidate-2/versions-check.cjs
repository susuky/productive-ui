// Run from upstream/ after building, with the study's existing Playwright and Chrome.
const { chromium } = require('playwright'),
  { readFileSync } = require('fs'),
  http = require('http'),
  assert = require('assert').strict;
const original = readFileSync('../notch.svg', 'utf8').match(/ d="([^"]*)"/)[1],
  deep = original.replace('25.25', '51.375');
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost'),
    file = url.pathname == '/' ? '/index.html' : url.pathname;
  try {
    const data = readFileSync('dist/svg-path-editor/browser' + file);
    res.writeHead(200, {
      'Content-Type':
        {
          html: 'text/html',
          css: 'text/css',
          js: 'application/javascript',
          svg: 'image/svg+xml',
          woff2: 'font/woff2',
        }[file.split('.').pop()] || 'application/octet-stream',
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
server.listen(0, '127.0.0.1', async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] });
  try {
    const url = 'http://127.0.0.1:' + server.address().port;
    const load = async (width, height) => {
      const ctx = await browser.newContext({
        viewport: { width, height },
        hasTouch: width < 500,
        isMobile: width < 500,
        acceptDownloads: true,
      });
      const page = await ctx.newPage();
      page.setDefaultTimeout(3000);
      page.on('pageerror', (e) => console.error(e.message));
      await page.goto(url);
      await page.waitForSelector('#path-input');
      await page.evaluate(() => document.fonts.ready);
      return page;
    };
    const set = async (page, path) => {
      await page.locator('#path-input').fill(path);
      await page.locator('#path-input').blur();
      await page.waitForTimeout(80);
    };
    const button = (p, name) => p.getByRole('button', { name, exact: true });
    const save = async (p, name) => {
      await p.locator('#new-version').click();
      await p.locator('#version-name').fill(name);
      await p.locator('#version-name').press('Enter');
      await p.waitForTimeout(100);
    };
    const populate = async (p) => {
      await set(p, original);
      await save(p, 'Original');
      await set(p, deep);
      await save(p, 'Deep notch');
      await button(p, 'Compare Original').click();
      await p.waitForTimeout(150);
    };
    for (const [w, h] of [
      [1440, 900],
      [390, 640],
      [320, 480],
    ]) {
      const p = await load(w, h),
        path = p.locator('#path-input'),
        overlay = p.locator('svg[app-canvas] path.comparison'),
        canvas = p.locator('svg[app-canvas]');
      const click = async (name) => {
        const b = button(p, name);
        if (w < 500) await b.tap();
        else await b.click();
        await p.waitForTimeout(55);
      };
      const d = () => path.inputValue();
      const press = async (name, key = 'Enter') => {
        const b = button(p, name);
        await b.focus();
        await b.press(key);
        await p.waitForTimeout(45);
      };
      const current = async (expected) => {
        assert.equal(await d(), expected);
        assert.equal(await canvas.locator('.working-path').getAttribute('d'), expected);
      };
      const aligned = async () => {
        const [a, b] = await canvas.evaluate((el) =>
          Array.from(el.querySelectorAll('.working-path,.comparison'), (n) => {
            const m = n.getScreenCTM();
            return [m.a, m.d, m.e, m.f];
          }),
        );
        assert.deepEqual(a, b);
        assert(a.every(Number.isFinite));
        assert.equal(await overlay.evaluate((n) => getComputedStyle(n).pointerEvents), 'none');
        return a;
      };
      await set(p, original);
      await save(p, 'Original');
      await p.locator('#svg_command_2_1').fill('51.375');
      await p.locator('#svg_command_2_1').blur();
      await p.waitForTimeout(60);
      await current(deep);
      await save(p, 'Deep notch');
      await save(p, ' original ');
      assert.match(await p.locator('#version-error').innerText(), /Name in use/);
      await p.locator('#version-name').press('Escape');
      await p.waitForTimeout(75);
      assert.equal(await p.locator('.saved-version').count(), 2);
      assert.equal(
        await p.locator('#new-version').evaluate((b) => b === document.activeElement),
        true,
      );
      await press('Compare Original', 'Space');
      assert.equal(await overlay.getAttribute('d'), original);
      await current(deep);
      const initial = await aligned();
      await click('Zoom In');
      const zoom = await aligned();
      assert(zoom[0] > initial[0]);
      const rect = await canvas.boundingBox();
      await p.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
      await p.mouse.down();
      await p.mouse.move(rect.x + rect.width / 2 + 21, rect.y + rect.height / 2 + 5, { steps: 3 });
      await p.mouse.up();
      await p.waitForTimeout(80);
      const pan = await aligned();
      assert(Math.abs(pan[2] - zoom[2]) > 10);
      await click('Compare Original');
      assert.equal(await overlay.count(), 0);
      await current(deep);
      await click('Compare Deep notch');
      await press('Restore Original');
      await current(original);
      await aligned();
      assert.equal(await overlay.getAttribute('d'), deep);
      await click('Undo');
      await current(deep);
      await click('Redo');
      await current(original);
      await set(p, original.replace('25.25', '30.5625'));
      await p.reload();
      await p.waitForSelector('#path-input');
      await p.waitForTimeout(230);
      assert.equal(await p.locator('.saved-version').count(), 2);
      await current(original.replace('25.25', '30.5625'));
      await click('Restore Deep notch');
      await current(deep);
      await click('Restore Original');
      await current(original);
      await click('Compare Deep notch');
      await click('Download as SVG');
      const [file] = await Promise.all([p.waitForEvent('download'), click('Download')]);
      const xml = readFileSync(await file.path(), 'utf8');
      const parsed = await p.evaluate((txt) => {
        const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
        return [
          doc.documentElement.tagName,
          doc.querySelectorAll('*').length,
          doc.querySelector('path')?.getAttribute('d'),
        ];
      }, xml);
      assert.deepEqual(parsed, ['svg', 2, original]);
      console.log('PASS', w, rect, xml);
      if (w === 1440) {
        await click('Save');
        await p.locator('mat-dialog-container input').fill('Original');
        await p
          .locator('mat-dialog-container')
          .getByRole('button', { name: 'Save', exact: true })
          .click();
        await p.waitForTimeout(300);
        await set(p, deep);
        await click('Open');
        await p.locator('tr').filter({ hasText: 'Original' }).first().click();
        await p.waitForTimeout(350);
        await current(original);
        console.log('original Save/Open intact');
      }
      await p.context().close();
    }
    const p = await load(320, 480);
    await populate(p);
    const c = p.locator('svg[app-canvas] circle.control').first();
    const r = await c.boundingBox();
    assert(r);
    const x = r.x + r.width / 2,
      y = r.y + r.height / 2;
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x, y - 28, { steps: 5 });
    await p.mouse.up();
    await p.waitForTimeout(80);
    let path = await p.locator('#path-input').inputValue();
    assert.notEqual(path, deep);
    console.log('drag', path);
    await button(p, 'Restore Deep notch').tap();
    await p.waitForTimeout(90);
    assert.equal(await p.locator('#path-input').inputValue(), deep);
    await button(p, 'Hide path editor').tap();
    await p.waitForTimeout(200);
    console.log('hidden', await p.locator('svg[app-canvas]').boundingBox());
    await button(p, 'Show path editor').tap();
    await p.waitForTimeout(200);
    console.log('reopen', await p.locator('svg[app-canvas]').boundingBox());
    const tab = await p.context().newPage();
    await tab.goto(url);
    await tab.waitForSelector('#new-version');
    await set(tab, original);
    await save(tab, 'Printer');
    await p.waitForTimeout(100);
    assert.equal(await p.locator('.saved-version').count(), 3);
    await tab.close();
    await p.evaluate(() => {
      const orig = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        if (k === 'svg-path-editor.versions') {
          Storage.prototype.setItem = orig;
          throw new DOMException('No space', 'QuotaExceededError');
        }
        orig.call(this, k, v);
      };
    });
    await save(p, 'Draft');
    assert.equal(await p.locator('#version-name').inputValue(), 'Draft');
    assert.match(await p.locator('#version-error').innerText(), /Storage/);
    assert.equal(await p.locator('.saved-version').count(), 3);
    await p.locator('#version-name').press('Enter');
    await p.waitForTimeout(150);
    assert.equal(await p.locator('.saved-version').count(), 4);
    console.log('stale tab, retry, drag passed');
    await set(p, 'M 8.5338125 12 L 24 12 Q 48 25.253125 72 12 Z');
    await save(p, 'Fine');
    await set(p, original);
    await button(p, 'Restore Fine').tap();
    await p.waitForTimeout(70);
    await p.locator('#svg_command_1_1').fill('15.625');
    await p.waitForTimeout(80);
    console.log('precision', await p.locator('#path-input').inputValue());
    assert((await p.locator('#path-input').inputValue()).includes('8.5338125'));
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    await browser.close();
    server.close();
  }
});
