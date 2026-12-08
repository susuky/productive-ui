import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd(), evidence = path.join(root, "evidence/v08/bookshop-date-233");
const runName = process.argv[2] || "layout-1", output = path.join(evidence, runName);
await mkdir(path.join(output, "screens"), { recursive: true });
const manifest = JSON.parse(await readFile(path.join(root, "docs/reviews/v08/ordinary-cold-224/operational-inputs.json"), "utf8"));
const fixture = JSON.parse(await readFile(manifest.nativeInputs.bookshop, "utf8"));
const targetBook = fixture.data.books.find(book => book.title.includes("夜渡手記"));
assert.ok(targetBook?.coverMedia);
const routes = [
  ["/before/refinement-18/", path.join(evidence, "source-before")],
  ["/after/refinement-18/", path.join(evidence, "source")],
  ["/before/refinement-3/", path.join(root, "docs/studies/plain-brief-bookshop/refinement-3")],
  ["/after/refinement-3/", path.join(root, "docs/studies/plain-brief-bookshop/refinement-3")]
];
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://127.0.0.1").pathname;
  const route = routes.find(([prefix]) => pathname.startsWith(prefix));
  if (!route) { res.writeHead(404); res.end(); return; }
  const name = pathname.slice(route[0].length) || "index.html";
  try {
    const body = await readFile(path.join(route[1], name));
    res.writeHead(200, { "Content-Type": types[path.extname(name)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
const result = { runName, textEnlargement: "A test-only root font-size of 200%; viewport dimensions stay fixed.", states: [], pageErrors: [] };
const cleanup = { contextsOpened: 0, contextsClosed: 0, browserClosed: false, serverClosed: false };
let browser, context, state;
const rect = el => {
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
};
async function screen(page, name) {
  const file = path.join(output, "screens", name + ".jpg");
  await page.screenshot({ path: file, quality: 85, type: "jpeg" });
  return path.relative(root, file);
}
async function openDetail(page) {
  await page.getByRole("button", { name: targetBook.title, exact: true }).click();
  await page.locator(".book-dialog .uploaded-cover img").evaluate(img => img.decode());
}
async function footerGeometry(page) {
  return page.locator(".book-dialog .dialog-footer").evaluate(footer => {
    const buttons = [...footer.querySelectorAll("button")].map(button => {
      const r = button.getBoundingClientRect();
      return { action: button.dataset.action, text: button.textContent, x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
    });
    return { buttons, shareRow: Math.max(...buttons.map(b => b.y)) < Math.min(...buttons.map(b => b.bottom)), horizontalOverflow: document.documentElement.scrollWidth > innerWidth };
  });
}
function sameRow(geometry) {
  assert.equal(geometry.shareRow, true, "The four actions occupy the same row.");
  assert.equal(geometry.horizontalOverflow, false);
  for (const button of geometry.buttons) {
    assert.ok(button.width >= 43 && button.height >= 43, JSON.stringify(button));
    assert.ok(button.x >= 0 && button.right <= state.viewport.width, JSON.stringify(button));
  }
}
try {
  browser = await chromium.launch({ executablePath: "/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome", headless: true, args: ["--disable-dev-shm-usage"] });
  for (const phase of ["before", "after"]) {
    for (const viewport of [{ width: 320, height: 844 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
      for (const scale of [1, 2]) {
        state = { phase, viewport, scale };
        context = await browser.newContext({ viewport, locale: "zh-TW", timezoneId: "Asia/Taipei" });
        cleanup.contextsOpened++;
        const page = await context.newPage();
        page.setDefaultTimeout(12000);
        page.on("pageerror", error => result.pageErrors.push({ ...state, message: error.message }));
        await page.clock.setFixedTime(new Date("2026-12-19T06:00:00Z"));
        await page.goto(origin + "/" + phase + "/refinement-18/");
        await page.locator(".featured .cover-art").waitFor();
        if (scale === 2) await page.addStyleTag({ content: "html{font-size:200%!important}" });
        await page.evaluate(() => document.fonts.ready);
        state.featured = await page.locator(".featured .cover-art").evaluate(el => {
          const r = el.getBoundingClientRect(), svg = el.querySelector("svg"), box = svg.viewBox.baseVal;
          return { width: r.width, height: r.height, renderedRatio: r.width / r.height, artworkRatio: box.width / box.height, horizontalOverflow: document.documentElement.scrollWidth > innerWidth };
        });
        if (phase === "after") {
          assert.ok(Math.abs(state.featured.renderedRatio - state.featured.artworkRatio) < .01, JSON.stringify(state.featured));
          assert.equal(state.featured.horizontalOverflow, false);
        }
        const label = phase + "-" + viewport.width + "-text" + scale * 100;
        state.shelfScreen = await screen(page, label + "-shelf");
        await page.locator("#navBooks").click();
        await page.getByRole("button", { name: "資料與移轉", exact: true }).click();
        await page.locator("#backupFile").setInputFiles(manifest.nativeInputs.bookshop);
        await page.getByRole("button", { name: "匯入並取代", exact: true }).click();
        await page.waitForFunction(() => document.querySelector("#dialogFeedback")?.textContent.startsWith("資料已匯入"));
        await page.getByRole("button", { name: "關閉", exact: true }).click();
        await page.locator("#navShelf").click();
        await openDetail(page);
        state.detailImage = await page.locator(".book-dialog .uploaded-cover img").evaluate(img => ({
          naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, objectFit: getComputedStyle(img).objectFit,
          renderedWidth: img.getBoundingClientRect().width, renderedHeight: img.getBoundingClientRect().height
        }));
        assert.equal(state.detailImage.naturalWidth, targetBook.coverMedia.width);
        assert.equal(state.detailImage.naturalHeight, targetBook.coverMedia.height);
        assert.equal(state.detailImage.objectFit, "contain");
        state.footer = await footerGeometry(page);
        if (phase === "after") sameRow(state.footer);
        state.detailScreen = await screen(page, label + "-detail");

        const downloadPromise = page.waitForEvent("download");
        await page.locator(".book-dialog .cover-original").click();
        const download = await downloadPromise;
        assert.equal(download.suggestedFilename(), targetBook.coverMedia.name);
        await download.saveAs(path.join(output, label + "-original-cover.png"));
        await page.locator(".book-close").click();
        assert.equal(await page.locator("#modal").isVisible(), false);
        assert.equal(await page.getByRole("button", { name: targetBook.title, exact: true }).evaluate(el => el === document.activeElement), true);
        await openDetail(page);
        const count = Number(await page.locator("#cartCount").innerText());
        await page.locator(".book-dialog [data-action=add]").click();
        await page.waitForFunction(expected => Number(document.querySelector("#cartCount").textContent) === expected, count + 1);
        state.footerAfterAdd = await footerGeometry(page);
        if (phase === "after") sameRow(state.footerAfterAdd);
        await page.locator(".book-dialog .detail-edit").click();
        assert.equal(await page.locator("#editBookTitle").inputValue(), targetBook.title);
        await page.getByRole("button", { name: "關閉", exact: true }).click();
        await openDetail(page);
        await page.getByRole("button", { name: "查看待預留", exact: true }).click();
        await page.locator("#reservationForm").waitFor();
        state.controls = { originalCoverDownload: true, close: true, focusRestored: true, add: true, edit: true, list: true };
        result.states.push(state);
        await context.close();
        cleanup.contextsClosed++;
        context = null;
      }
    }
  }
  assert.deepEqual(result.pageErrors, []);
  result.status = "passed";
} catch (error) {
  result.status = "failed";
  result.failure = { state, message: error.message, stack: error.stack };
  if (context) {
    try { await context.pages()[0].screenshot({ path: path.join(output, "failure.jpg"), quality: 85, type: "jpeg" }); } catch {}
  }
  process.exitCode = 1;
} finally {
  if (context) { await context.close(); cleanup.contextsClosed++; }
  if (browser) { await browser.close(); cleanup.browserClosed = !browser.isConnected(); }
  await new Promise(resolve => server.close(resolve));
  cleanup.serverClosed = !server.listening;
  await writeFile(path.join(output, "cleanup.json"), JSON.stringify(cleanup, null, 2) + "\n");
  await writeFile(path.join(output, "results.json"), JSON.stringify(result, null, 2) + "\n");
  console.log(JSON.stringify({ status: result.status, states: result.states.length, failure: result.failure, cleanup, results: path.relative(root, path.join(output, "results.json")) }, null, 2));
}
