import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, expect } from "@playwright/test";

export async function runCanvasAutoText({
  baseUrl = process.env.KANSO_TEST_APP || "http://127.0.0.1:5175",
  artifactDir = process.env.KANSO_SCREENSHOTS || "/tmp/kanso-auto-text-results",
  fixturePath = fileURLToPath(new URL("./fixtures/native-text-font-fallback.excalidraw", import.meta.url)),
} = {}) {
  await mkdir(artifactDir, { recursive: true });
  const native = JSON.parse(await readFile(fixturePath, "utf8"));
  const expected = native.elements[0];
  const browser = await chromium.launch({ channel: "chrome" });
  const contexts = [];
  let noteId;
  const errors = [];
  async function newPage() {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
    contexts.push(context);
    assert.deepEqual(await context.storageState(), { cookies: [], origins: [] });
    const page = await context.newPage();
    page.on("pageerror", error => errors.push(error.message));
    return page;
  }
  async function download(page, format, file) {
    if (await page.getByTitle("匯出白板", { exact: true }).count()) {
      await page.getByTitle("匯出白板", { exact: true }).click();
    } else {
      await page.getByTitle("白板選單", { exact: true }).click();
      const submenu = page.locator(".canvas-actions-menu .export-submenu > summary");
      if (await submenu.count()) await submenu.click();
    }
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name: format, exact: true }).click();
    const result = await pending;
    await result.saveAs(join(artifactDir, file));
    return join(artifactDir, file);
  }
  async function settledFonts(page) {
    await page.waitForFunction(() => [...document.fonts].some(font => font.family === "Excalifont" && font.status === "loaded"));
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  }
  async function inspect(page, label) {
    await settledFonts(page);
    await page.getByRole("button", { name: "顯示全部內容", exact: true }).click();
    const file = await download(page, "白板 .excalidraw", label + ".excalidraw");
    const exported = JSON.parse(await readFile(file, "utf8"));
    const actual = exported.elements.find(element => element.id === expected.id);
    assert(actual, "native text object remains present");
    assert.equal(actual.text, expected.text);
    assert.equal(actual.originalText, expected.originalText);
    const measured = await page.evaluate(text => {
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.font = "20px Excalifont";
      return ctx.measureText(text).width;
    }, "Rain break / 22:41");
    assert.ok(actual.width >= measured - 0.1, "native text bounds contain the loaded-font line");
    assert.ok(actual.width > expected.width + 20, "fallback-font bounds were recomputed");
    assert.equal(actual.height, expected.height);
    assert.equal(actual.x, expected.x);
    assert.equal(actual.y, expected.y);
    await page.screenshot({ path: join(artifactDir, label + ".png") });
    return { width: actual.width, height: actual.height, measured, text: actual.text };
  }
  try {
    const author = await newPage();
    await author.goto(baseUrl);
    await author.getByRole("button", { name: "白板", exact: true }).click();
    await author.getByRole("button", { name: "新增白板", exact: true }).click();
    await author.getByLabel("筆記標題", { exact: true }).fill("原生字型載入回歸 / Native font metrics " + Date.now());
    await expect(author.locator("canvas.interactive")).toBeVisible();
    noteId = new URL(author.url()).searchParams.get("note");
    assert(noteId);
    await author.locator("canvas.interactive").evaluate((canvas, text) => {
      const data = new DataTransfer();
      data.items.add(new File([text], "native-text-font-fallback.excalidraw", { type: "application/json" }));
      canvas.dispatchEvent(new DragEvent("drop", { dataTransfer: data, bubbles: true, cancelable: true }));
    }, JSON.stringify(native));
    const authored = await inspect(author, "auto-text-author");
    await expect(author.getByRole("button", { name: "已儲存", exact: true })).toBeVisible();

    const reader = await newPage();
    await reader.goto(baseUrl + "/?note=" + noteId);
    await expect(reader.locator("canvas.static")).toBeVisible();
    const reopened = await inspect(reader, "auto-text-fresh-reader");
    await download(reader, "PNG 圖片", "auto-text.png");
    assert.deepEqual(errors, []);
    const result = { verifiedAt: new Date().toISOString(), inputWidth: expected.width, authored, reopened, freshStorage: { cookies: [], origins: [] }, runtimeErrors: errors };
    await writeFile(join(artifactDir, "canvas-auto-text.json"), JSON.stringify(result, null, 2) + "\n");
    console.log("PASS native file import, font-bound repair, actual export and fresh-context backend readback", JSON.stringify(result));
    return result;
  } finally {
    await Promise.all(contexts.map(context => context.close()));
    await browser.close();
    if (noteId) await fetch(baseUrl + "/api/notes/" + noteId, { method: "DELETE" });
  }
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) await runCanvasAutoText();
