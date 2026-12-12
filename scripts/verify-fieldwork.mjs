import assert from "node:assert/strict";
import {readFile, mkdtemp, rm} from "node:fs/promises";
import {createServer} from "node:http";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {chromium} from "playwright";

const browser = await chromium.launch();
const url = new URL("../docs/apps/fieldwork/index.html", import.meta.url).href;
const errors = [];
const open = async (width, height) => {
  const context = await browser.newContext({viewport: {width, height}});
  const page = await context.newPage();
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.goto(url);
  assert.equal(await page.title(), "Desert bloom · Design · Loomlet");
  return page;
};
async function download(page) {
  await page.click("#export");
  const pending = page.waitForEvent("download");
  await page.click("#downloadFile");
  const path = await (await pending).path();
  return {path, pattern: JSON.parse(await readFile(path, "utf8"))};
}

try {
  const page = await open(1350, 930);
  await page.click("#new");
  for (const [id, value] of Object.entries({title:"Morning tide", width:"3", rows:"2", times:"3"})) {
    await page.fill("#" + id, value);
  }
  await page.click("#apply");
  await page.click("#settings");
  await page.fill("#title", "North sea");
  await page.click("#apply");
  await page.click("#undo");
  assert.equal(await page.title(), "Morning tide · Design · Loomlet");
  const first = page.getByRole("button", {name:/^Row 1, bead 1,/});
  await first.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("c");
  await page.keyboard.press("Enter");
  const counts = () => page.locator(".pick b").allTextContents();
  assert.deepEqual(await counts(), ["12", "0", "3", "3", "0", "0"]);
  await page.click("#undo");
  await page.reload();
  assert.deepEqual(await counts(), ["15", "0", "0", "3", "0", "0"]);
  await page.click("#redo");
  await page.click("#mode");
  for (let i = 0; i < 3; i++) await page.click("#next");
  await page.reload();
  assert.equal(await page.textContent("#current"), "Row 4 of 6");
  const second = await page.context().newPage();
  await second.goto(url);
  await second.click("#next");
  await page.getByRole("heading", {name:"Row 5 of 6"}).waitFor();
  await second.click("#previous");
  await page.getByRole("heading", {name:"Row 4 of 6"}).waitFor();
  await second.close();
  const {path, pattern} = await download(page);
  assert.deepEqual(pattern.design.rows, [[3, 0, 0], [2, 0, 0]]);
  assert.equal(pattern.done, 3);

  const phone = await open(320, 480);
  await phone.click("#library");
  await phone.getByRole("button", {name:"Delete Desert bloom"}).click();
  await phone.click("#accept");
  await phone.keyboard.press("Escape");
  assert.ok(await phone.isVisible("#empty"));
  await phone.setInputFiles("#file", {name:"bad.json", mimeType:"application/json", buffer:Buffer.from("{}")});
  await phone.locator("#importError").waitFor({state:"visible"});
  assert.ok(await phone.isVisible("#empty"));
  await phone.setInputFiles("#file", path);
  await phone.locator("#current").waitFor({state:"visible"});
  assert.deepEqual((await download(phone)).pattern, pattern);
  await phone.click("#previous");
  await phone.reload();
  assert.equal(await phone.textContent("#marker"), "Row 3 of 6");
  assert.deepEqual(await phone.locator("#thread b").allTextContents(), ["D", "A", "A"]);
  for (let i = 0; i < 4; i++) await phone.click("#next");
  assert.equal(await phone.textContent("#current"), "Bracelet complete");
  await phone.click("#new");
  await phone.fill("#title", "Wide grid");
  await phone.fill("#width", "15");
  await phone.fill("#rows", "32");
  await phone.click("#apply");
  await phone.locator(".column button").last().focus();
  const number = await phone.locator(".column b").last().boundingBox();
  assert.ok(number.x >= 0 && number.y >= 0 && number.y + number.height <= 480);
  assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth), 320);
  const profile = await mkdtemp(join(tmpdir(), "loomlet-"));
  const server = createServer(async (req, res) => {
    const name = new URL(req.url, "http://localhost").pathname.slice(1) || "index.html";
    if (!/^[\w.-]+$/.test(name)) return res.writeHead(404).end();
    const file = await readFile(new URL(name, url)).catch(() => null);
    if (!file) return res.writeHead(404).end();
    const types = {html:"text/html; charset=utf-8", js:"text/javascript", css:"text/css", json:"application/json", woff2:"font/woff2"};
    res.setHeader("Content-Type", types[name.split(".").pop()] || "application/octet-stream");
    res.end(file);
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const origin = "http://127.0.0.1:" + server.address().port + "/";
  const options = {viewport:{width:390,height:844}, hasTouch:true};
  let context;
  try {
    const plain = await browser.newPage({...options, javaScriptEnabled:false});
    await plain.goto(origin);
    const [file] = await Promise.all([plain.waitForEvent("download"), plain.click("#checkFile")]);
    const original = JSON.parse(await readFile(await file.path(), "utf8"));
    await plain.close();
    context = await chromium.launchPersistentContext(profile, options);
    let sheet = context.pages()[0];
    await sheet.goto(origin);
    await sheet.evaluate(() => navigator.serviceWorker.ready);
    await sheet.waitForFunction(() => navigator.serviceWorker.controller);
    await sheet.tap("#library");
    await sheet.tap("#starter summary");
    await sheet.tap("#tryCheck");
    await sheet.getByText("Two-color check", {exact:true}).waitFor();
    assert.deepEqual((await download(sheet)).pattern, original);
    await sheet.tap("#mode");
    await sheet.tap("#next");
    assert.deepEqual(await sheet.locator(".pick b").allTextContents(), ["4","5","0","0","0","0"]);
    const progress = (await download(sheet)).pattern;
    assert.equal(progress.done, 1);
    await context.close();
    context = await chromium.launchPersistentContext(profile, options);
    await context.setOffline(true);
    sheet = context.pages()[0];
    await sheet.goto(origin + "?from=work");
    assert.deepEqual((await download(sheet)).pattern, progress);
    assert.deepEqual(await sheet.locator("#thread b").allTextContents(), ["B","A","B"]);
    await sheet.tap("#previous");
    await sheet.reload();
    assert.deepEqual((await download(sheet)).pattern, {...progress, done:0});
  } finally {
    await context?.close();
    await new Promise(resolve => server.close(resolve));
    await rm(profile, {recursive:true, force:true});
  }
  assert.deepEqual(errors, []);
  console.log("Loomlet passed design, saved correction, transfer, static sample, mobile weaving and a cold offline return.");
} finally {
  await browser.close();
}
