#!/usr/bin/env node
// Independent, outcome-based checks for both published Margin bookshops.
// Run: node scripts/verify-studies.mjs [--candidate docs/studies/margin/initial]
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { auditInterface } from '../skills/productive-ui/scripts/audit-interface.mjs';

const repo = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
assert(args.length === 0 || (args.length === 2 && args[0] === '--candidate'), 'Usage: node scripts/verify-studies.mjs [--candidate PATH]');
const candidates = args.length
  ? [{ name: 'candidate', path: args[1].replace(/\/$/, '') }]
  : [{ name: 'initial', path: 'docs/studies/margin/initial' }, { name: 'refined', path: 'docs/studies/margin' }];
const evidence = process.env.STUDY_EVIDENCE_DIR || '.artifacts/forward-v05/independent-review';
const desktop = { width: 1440, height: 1000 };
const phone = { width: 375, height: 812 };
const narrow = { width: 320, height: 640 };
const channel = process.env.BROWSER_CHANNEL || 'chrome';
const books = [
  ['The Shape of a Quiet Day', 'Mara Ellis', 'Essays'],
  ['Rooms for Looking', 'Theo Bell', 'Art'],
  ['A Field Guide to Elsewhere', 'June Park', 'Travel'],
  ['The Last Lightkeeper', 'Iris Hale', 'Fiction'],
  ['Growing in Company', 'Ada North', 'Nature'],
  ['Notes from the Night Train', 'Luca Vale', 'Poetry'],
];
const lighthouse = books[3][0];
const description = 'Two siblings return to an island lighthouse and the unfinished story their father left behind.';
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://local').pathname);
    if (pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    let file = resolve(repo, '.' + pathname);
    if ((await stat(file)).isDirectory()) file += '/index.html';
    const bytes = await readFile(file);
    res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' });
    res.end(bytes);
  } catch { res.writeHead(404); res.end('Not found'); }
});
await mkdir(resolve(repo, evidence), { recursive: true });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = 'http://127.0.0.1:' + server.address().port;
let browser;
const report = {
  generatedAt: new Date().toISOString(),
  method: 'Independent Playwright operations through accessible controls; isolated browser contexts, real Storage.setItem failures, local-file offline visit, rendered auditInterface checks.',
  browserChannel: channel, viewports: { desktop, phone, narrow }, versions: [],
};

function titleButton(page, title) { return page.getByRole('article').getByRole('button', { name: title, exact: true }); }
function listButton(page) { return page.getByRole('button', { name: /^Reading list,/ }); }
function cardAction(page, verb, title) {
  return page.getByRole('button', { name: verb + ' ' + title + (verb === 'Save' ? ' to' : ' from') + ' reading list', exact: true });
}
async function cards(page, titles) {
  assert.deepEqual(await page.getByRole('article').getByRole('heading', { level: 3 }).allTextContents(), titles);
}
async function listCount(page, count) {
  await page.getByRole('button', { name: 'Reading list, ' + count + (count === 1 ? ' book' : ' books'), exact: true }).waitFor({ state: 'visible' });
}
async function focusOn(locator) {
  await locator.page().evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  try { await locator.page().waitForFunction(el => el === document.activeElement, await locator.elementHandle()); }
  catch(error){throw new Error('Expected focus '+await locator.evaluate(el=>el.outerHTML)+'; actual '+await locator.page().evaluate(()=>document.activeElement.outerHTML),{cause:error});}
}
async function noOverflow(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Page overflows horizontally');
}
async function inViewport(locator) {
  const rect = await locator.boundingBox();
  const viewport = locator.page().viewportSize();
  assert(rect && rect.x >= -1 && rect.y >= -1 && rect.x + rect.width <= viewport.width + 1 && rect.y + rect.height <= viewport.height + 1,
    'Operated control is clipped by the viewport');
}
async function stored(page) { return page.evaluate(() => Object.entries(localStorage)); }
async function blockWrites(page) {
  await page.evaluate(() => {
    window.testOriginalSetItem = Storage.prototype.setItem;
    window.testWriteAttempts = 0;
    Storage.prototype.setItem = function () {
      window.testWriteAttempts++;
      throw new DOMException('Storage full during independent check', 'QuotaExceededError');
    };
  });
}
async function restoreWrites(page) {
  await page.evaluate(() => { Storage.prototype.setItem = window.testOriginalSetItem; });
}

try {
  browser = await chromium.launch({ channel, headless: true, args: ['--no-sandbox'] });
  report.browserVersion = browser.version();
  for (const candidate of candidates) {
    const result = { ...candidate, checks: [], audits: [], consoleErrors: [], externalRequests: [] };
    report.versions.push(result);
    const url = origin + '/' + candidate.path + '/';
    const prefix = candidate.name === 'candidate' ? candidate.path.split('/').filter(Boolean).slice(-1)[0] : candidate.name;
    const withPage = async (viewport, fn, offline = false) => {
      const context = await browser.newContext({ viewport, hasTouch: viewport.width < 600, deviceScaleFactor: 1 });
      context.setDefaultTimeout(5000);
      context.on('page', page => {
        page.on('pageerror', err => result.consoleErrors.push({ type: 'pageerror', message: err.message }));
        page.on('console', msg => { if (msg.type() === 'error') result.consoleErrors.push({ type: 'console', message: msg.text() }); });
      });
      await context.route('**/*', route => {
        const requestUrl = route.request().url();
        if (/^https?:/.test(requestUrl) && (offline || !requestUrl.startsWith(origin + '/'))) {
          result.externalRequests.push(requestUrl); return route.abort();
        }
        return route.continue();
      });
      try {
        const page = await context.newPage();
        await page.goto(offline ? pathToFileURL(resolve(repo, candidate.path, 'index.html')).href : url);
        return await fn(page, context);
      } finally { await context.close(); }
    };
    const audit = async (page, state, root = 'body') => {
      await page.locator(root).evaluateAll(elements => Promise.all(elements.flatMap(element => element.getAnimations()).map(animation => animation.finished)));
      const observed = await page.evaluate(auditInterface, { root });
      assert(observed.observed.textNodes > 0 && observed.observed.controls > 0, `${state}: rendered audit must observe actual text and controls`);
      result.audits.push({ state, root, ...observed });
    };
    const shot = (page, state, fullPage = false) => page.screenshot({ path: resolve(repo, evidence, prefix + '-' + state + '.png'), fullPage });
    const check = async (id, name, fn) => {
      const start = Date.now();
      try {
        const detail = await fn();
        result.checks.push({ id, name, status: 'passed', detail, durationMs: Date.now() - start });
      } catch (error) {
        result.checks.push({ id, name, status: 'failed', error: error.stack, durationMs: Date.now() - start });
      }
      console.log(candidate.name + ': ' + result.checks.at(-1).status.toUpperCase() + ' — ' + name);
    };

    await check('catalogue', 'Six original books and every category', () => withPage(desktop, async page => {
      await cards(page, books.map(b => b[0]));
      for (const [title, author] of books) assert((await page.getByRole('article').filter({ has: page.getByRole('heading', { name: title, exact: true }) }).innerText()).includes(author));
      await audit(page, 'desktop-shelves');
      await shot(page, 'desktop-shelves', true);
      for (const [title, , category] of books) {
        const control = page.getByRole('button', { name: category, exact: true });
        await control.click();
        await cards(page, [title]);
        assert.equal(await control.getAttribute('aria-pressed'), 'true');
      }
      await page.getByRole('button', { name: 'All', exact: true }).click();
      await cards(page, books.map(b => b[0]));
      return 'All six title/author pairs; each category returns its matching book; All restores six.';
    }));

    await check('search', 'Title, author, combined filters and empty recovery', () => withPage(desktop, async page => {
      const search = page.getByRole('searchbox', { name: 'Search title or author' });
      await search.fill('quiet DAY'); await cards(page, [books[0][0]]);
      await search.fill('june PARK'); await cards(page, [books[2][0]]);
      await page.getByRole('button', { name: 'Fiction', exact: true }).click();
      await cards(page, []);
      await page.getByRole('button', { name: 'Clear filters', exact: true }).waitFor({ state: 'visible' });
      await audit(page, 'desktop-no-results');
      await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
      await cards(page, books.map(b => b[0]));
      assert.equal(await search.inputValue(), '');
      await search.fill('no such margin book'); await cards(page, []);
      await page.getByRole('button', { name: 'Clear search', exact: true }).click();
      await cards(page, books.map(b => b[0]));
      return 'Case-insensitive title and author searches, category intersection, Clear filters and Clear search.';
    }));

    await check('keyboard', 'Keyboard discovery, detail content and focus return', () => withPage(desktop, async page => {
      await page.keyboard.press('Tab');
      await focusOn(page.getByRole('link', { name: 'Skip to the books' }));
      await page.keyboard.press('Enter');
      const title = titleButton(page, lighthouse);
      for (let i = 0; i < 45 && !await title.evaluate(el => el === document.activeElement); i++) await page.keyboard.press('Tab');
      await focusOn(title);
      const paint = await title.evaluate(el => {
        const s = getComputedStyle(el);
        return { outline: parseFloat(s.outlineWidth), style: s.outlineStyle, shadow: s.boxShadow };
      });
      assert((paint.outline >= 1 && paint.style !== 'none') || paint.shadow !== 'none', 'Keyboard focus has no visible indicator');
      await page.keyboard.press('Enter');
      const dialog = page.getByRole('dialog', { name: lighthouse });
      await dialog.waitFor({ state: 'visible' });
      assert((await dialog.innerText()).includes(description));
      assert((await dialog.innerText()).includes('Iris Hale'));
      await audit(page, 'desktop-details', 'dialog,[role="dialog"]');
      await shot(page, 'desktop-details');
      for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab']) {
        await page.keyboard.press(key);
        assert(await dialog.evaluate(el => el.contains(document.activeElement)), 'Focus escaped the open detail dialog');
      }
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' }); await focusOn(title);
      await page.keyboard.press('Enter');
      await page.getByRole('button', { name: 'Close book details', exact: true }).click();
      await dialog.waitFor({ state: 'hidden' }); await focusOn(title);
      return 'Tab from skip link to book, visible focus, original synopsis, dialog focus loop, Escape/close restore the opener.';
    }));

    await check('reading-list', 'Save, return on a new visit, reopen, remove and undo', () => withPage(desktop, async (page, context) => {
      await titleButton(page, lighthouse).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Save to reading list', exact: true }).click();
      await page.getByRole('button', { name: 'Close book details', exact: true }).click();
      await listCount(page, 1);
      await page.close();
      page = await context.newPage(); await page.goto(url);
      await listCount(page, 1); await listButton(page).click(); await cards(page, [lighthouse]);
      await audit(page, 'desktop-saved-list'); await shot(page, 'desktop-saved-list', true);
      await titleButton(page, lighthouse).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Remove from reading list', exact: true }).waitFor({ state: 'visible' });
      await page.keyboard.press('Escape'); await page.getByRole('dialog').waitFor({ state: 'hidden' });
      await focusOn(titleButton(page, lighthouse));
      await cardAction(page, 'Remove', lighthouse).focus(); await page.keyboard.press('Enter');
      await cards(page, []); await listCount(page, 0);
      const browse = page.getByRole('button', { name: 'Browse the shelves', exact: true });
      await focusOn(browse); await audit(page, 'desktop-empty-list');
      await page.getByRole('button', { name: 'Undo', exact: true }).click(); await cards(page, [lighthouse]);
      await page.reload(); await listButton(page).click(); await cards(page, [lighthouse]);
      await cardAction(page, 'Remove', lighthouse).click();
      await page.reload(); await listCount(page, 0); await listButton(page).click(); await cards(page, []);
      await page.getByRole('button', { name: 'Browse the shelves', exact: true }).click();
      await cards(page, books.map(b => b[0]));
      return 'Saved detail survives closing/reopening the tab; removal moves focus to recovery; Undo and final removal persist after reload.';
    }));

    await check('storage-failure', 'Failed storage writes preserve the prior list and retry', () => withPage(desktop, async page => {
      await cardAction(page, 'Save', lighthouse).click(); await listCount(page, 1);
      const before = await stored(page);
      await blockWrites(page); await cardAction(page, 'Save', books[1][0]).click();
      assert(await page.evaluate(() => window.testWriteAttempts > 0), 'The failed save did not reach Storage.setItem');
      await listCount(page, 1); await cardAction(page, 'Save', books[1][0]).waitFor({ state: 'visible' });
      await cardAction(page, 'Remove', lighthouse).waitFor({ state: 'visible' });
      assert.deepEqual(await stored(page), before);
      assert.match(await page.getByRole('status').innerText(), /couldn.t|unable|failed/i);
      await audit(page, 'desktop-storage-error'); await shot(page, 'desktop-storage-error');
      await restoreWrites(page); await page.getByRole('button', { name: 'Try again', exact: true }).click(); await listCount(page, 2);
      await page.reload(); await listCount(page, 2);
      const twoBooks = await stored(page);
      await blockWrites(page); await cardAction(page, 'Remove', lighthouse).click();
      await listCount(page, 2); await cardAction(page, 'Remove', lighthouse).waitFor({ state: 'visible' });
      assert.deepEqual(await stored(page), twoBooks);
      await restoreWrites(page); await page.getByRole('button', { name: 'Try again', exact: true }).click();
      await page.reload(); await listCount(page, 1); await listButton(page).click(); await cards(page, [books[1][0]]);
      return 'Real QuotaExceededError on add and remove leaves prior UI/storage intact; Try again commits after writes are restored.';
    }));

    await check('phone', 'Phone controls, narrow detail scrolling and saved list', async () => {
      for (const viewport of [phone, narrow]) await withPage(viewport, async page => {
        await noOverflow(page); await audit(page, 'phone-' + viewport.width + '-shelves');
        await shot(page, 'phone-' + viewport.width + '-shelves', true);
        const poetry = page.getByRole('button', { name: 'Poetry', exact: true });
        await poetry.tap(); await inViewport(poetry); await cards(page, [books[5][0]]);
        await page.getByRole('button', { name: 'All', exact: true }).tap();
        const search = page.getByRole('searchbox', { name: 'Search title or author' });
        await search.fill('Iris Hale'); await cards(page, [lighthouse]); await inViewport(search);
        await titleButton(page, lighthouse).tap();
        const dialog = page.getByRole('dialog', { name: lighthouse });
        await audit(page, 'phone-' + viewport.width + '-details', 'dialog,[role="dialog"]');
        await shot(page, 'phone-' + viewport.width + '-details');
        const save = dialog.getByRole('button', { name: 'Save to reading list', exact: true });
        await save.tap();
        await inViewport(dialog.getByRole('button', { name: 'Remove from reading list', exact: true }));
        await page.getByRole('button', { name: 'Close book details', exact: true }).tap();
        await listButton(page).tap(); await cards(page, [lighthouse]); await noOverflow(page);
        await audit(page, 'phone-' + viewport.width + '-saved-list');
        await cardAction(page, 'Remove', lighthouse).tap(); await cards(page, []); await listCount(page, 0);
      });
      return '375×812 and 320×640: final category, search, detail save, close, list and remove; controls stay reachable with no page overflow.';
    });

    await check('offline', 'Cold local-file visit with all HTTP requests blocked', () => withPage(desktop, async page => {
      await cards(page, books.map(b => b[0]));
      const images = await page.locator('img').evaluateAll(imgs => imgs.filter(img => img.getClientRects().length).map(img => ({ src: img.getAttribute('src'), loaded: img.complete && img.naturalWidth > 0 })));
      assert(images.length >= 6 && images.every(img => img.loaded), 'Book artwork failed to load offline');
      await page.getByRole('searchbox', { name: 'Search title or author' }).fill('Iris');
      await cards(page, [lighthouse]); await titleButton(page, lighthouse).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Save to reading list', exact: true }).click();
      await page.getByRole('button', { name: 'Close book details', exact: true }).click();
      await page.reload(); await listCount(page, 1); await listButton(page).click(); await cards(page, [lighthouse]);
      return 'Opened index.html directly with HTTP blocked; artwork, search, details and saving across reload worked.';
    }, true));


    if (candidate.name === 'refined' || candidate.path === 'docs/studies/margin') {
      await check('dialog-reopen-feedback', 'Deferred native close keeps feedback in a reopened dialog', async () => {
        await withPage(desktop, async page => {
          const title = books[0][0];
          await cardAction(page, 'Save', title).click();
          await titleButton(page, title).click();
          await page.getByRole('dialog').getByRole('button', { name: 'Remove from reading list', exact: true }).click();
          await listCount(page, 0);
          const observation = await page.evaluate(async () => {
            const dialog = document.getElementById('book-dialog');
            let reopenedWhenCloseArrived = false;
            await new Promise(resolve => {
              dialog.addEventListener('close', () => {
                reopenedWhenCloseArrived = dialog.open;
                setTimeout(resolve, 0);
              }, { once: true });
              dialog.close();
              dialog.showModal();
            });
            return { reopenedWhenCloseArrived, open: dialog.open, feedbackInside: dialog.contains(document.getElementById('toast')) };
          });
          assert.deepEqual(observation, { reopenedWhenCloseArrived: true, open: true, feedbackInside: true });
          await page.getByRole('button', { name: 'Undo', exact: true }).focus();
          await page.keyboard.press('Enter');
          await listCount(page, 1);
          await page.reload();
          await listCount(page, 1);
        });
      });
      await check('revisit-review', 'Restore a filtered visit and review saved books without closing', async () => {
        for (const viewport of [desktop, narrow]) await withPage(viewport, async (page, context) => {
          const saved = [books[0][0], books[1][0], lighthouse, books[5][0]];
          const selection = [books[0][0], lighthouse, books[5][0]];
          for (const title of saved) await cardAction(page, 'Save', title).click();
          await listButton(page).click(); await page.getByRole('searchbox').fill('a');
          await page.reload();
          assert.equal(await listButton(page).getAttribute('aria-pressed'), 'true');
          assert.equal(await page.getByRole('searchbox').inputValue(), 'a');
          await page.close(); page = await context.newPage(); await page.goto(url);
          assert.equal(await listButton(page).getAttribute('aria-pressed'), 'true');
          assert.equal(await page.getByRole('searchbox').inputValue(), 'a');
          await cards(page, selection);
          await titleButton(page, selection[0]).focus(); await page.keyboard.press('Enter');
          const dialog = page.getByRole('dialog');
          const focusStaysUsable = async message => {
            await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
            assert(await dialog.evaluate(el => el.contains(document.activeElement) && !document.activeElement.matches(':disabled')), message);
          };
          assert(await page.getByRole('button', { name: 'Previous book', exact: true }).isDisabled());
          await page.getByRole('button', { name: 'Next book: ' + selection[1], exact: true }).focus();
          await page.keyboard.press('Enter');
          await page.getByRole('dialog', { name: selection[1] }).waitFor({ state: 'visible' });
          await focusStaysUsable('Sequential review lost keyboard focus');
          await page.keyboard.press('Enter');
          await page.getByRole('dialog', { name: selection[2] }).waitFor({ state: 'visible' });
          assert(await page.getByRole('button', { name: 'Next book', exact: true }).isDisabled());
          await focusStaysUsable('At the last book, disabling Next left focus outside the dialog');
          await audit(page, 'review-' + viewport.width + '-last-book', 'dialog,[role="dialog"]');
          await page.goBack(); await dialog.waitFor({ state: 'hidden' });
          await cards(page, selection); assert.equal(await page.getByRole('searchbox').inputValue(), 'a');
          await page.goForward();
          await page.getByRole('dialog', { name: selection[2] }).waitFor({ state: 'visible' });
          await dialog.getByRole('button', { name: 'Remove from reading list', exact: true }).focus();
          await page.keyboard.press('Enter'); await listCount(page, 3);
          await page.getByRole('button', { name: 'Undo', exact: true }).focus();
          await page.keyboard.press('Enter'); await listCount(page, 4);
          await focusStaysUsable('Undo removed its focused control without restoring dialog focus');
          assert.match(await dialog.getByRole('navigation', { name: 'Review reading list' }).innerText(), /3 of 3/);
          await audit(page, 'review-' + viewport.width + '-undo', 'dialog,[role="dialog"]');
          await page.keyboard.press('Escape'); await dialog.waitFor({ state: 'hidden' });
          await page.waitForFunction(title => [...document.querySelectorAll('article')].some(article => article.textContent.includes(title) && article.contains(document.activeElement)), selection[2]);
          await cards(page, selection); await noOverflow(page);
        });
        return 'Reload and fresh bare-URL tab restore view/query; Next reviews only matching saved books; endpoint focus, Back/Forward, Undo and return focus work at 1440px and 320px.';
      });
    }

    await check('interface-audit', 'Rendered text, target, naming, overflow and console checks', async () => {
      const findings = result.audits.flatMap(a => a.findings.map(f => ({ state: a.state, ...f })));
      assert.equal(findings.length, 0, JSON.stringify(findings));
      assert.equal(result.consoleErrors.length, 0, JSON.stringify(result.consoleErrors));
      assert.equal(result.externalRequests.length, 0, JSON.stringify(result.externalRequests));
      return result.audits.length + ' rendered states audited; no findings, app console errors or external HTTP requests.';
    });
    result.status = result.checks.every(c => c.status === 'passed') ? 'passed' : 'failed';
  }
} finally {
  if (browser) await browser.close();
  await new Promise(r => server.close(r));
}
report.status = report.versions.every(v => v.status === 'passed') ? 'passed' : 'failed';
const output = process.env.VERIFY_OUTPUT_DIR ? resolve(process.env.VERIFY_OUTPUT_DIR, 'study-checks.json') : args.length ? evidence + '/candidate-checks.json' : 'docs/studies/checks.json';
await mkdir(dirname(resolve(repo, output)), { recursive: true });
await writeFile(resolve(repo, output), JSON.stringify(report, null, 2) + '\n');
console.log(report.status.toUpperCase() + ': ' + output);
process.exitCode = report.status === 'passed' ? 0 : 1;
