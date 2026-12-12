import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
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
  assert.deepEqual(errors, []);
  console.log("Loomlet passed design, saved correction, transfer and mobile weaving.");
} finally {
  await browser.close();
}
