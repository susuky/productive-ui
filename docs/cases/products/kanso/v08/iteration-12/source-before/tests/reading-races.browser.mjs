import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {fileURLToPath} from "node:url";
import { chromium, expect } from "@playwright/test";
import { startKanso } from "../server/index.mjs";

export async function runReadingRaces({width=1440,suffix="",frames=0,artifactDir}={}) {
const dataDir = await mkdtemp(join(tmpdir(), "kanso-reading-races-"));
const service = await startKanso({ dataDir, host: "127.0.0.1", port: 0, previewPort: 0, seed: false });
const base = "http://127.0.0.1:" + service.port;
const rows = ["Current pane", "Requested pane", "Restored pane"].map(title => service.ctx.createNote({ kind: "markdown", title, content: { markdown: title + " content" } }));
const database = service.ctx.createNote({ kind: "database", title: "Reading request races", content: {
  properties: [{ id: "title", name: "Name", type: "title" }],
  rows: rows.map(note => ({ id: note.id, noteId: note.id, title: note.title })),
  views: [{ id: "gallery", name: "Records", type: "gallery", openMode: "side", cover: { type: "none" } }]
} });
await fetch(base + "/api/workspaces", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Restored layout", layout: { current: database.id, secondary: { id: rows[2].id, mode: "split" } } }) });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height: 900 }, serviceWorkers: "block" });
const output = artifactDir || process.env.ARTIFACT_DIR || "artifacts/qa-reading-races";
await mkdir(output, { recursive: true });
const results = [], errors = [];
page.on("pageerror", error => errors.push(error.message));
const deferred = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; };
const secondaryTitle = () => page.locator(".secondary-pane .document-title");
let gate;
async function prepare(name) {
  await page.goto(base + "/?note=" + database.id);
  await expect(page.locator(".note-primary .document-title")).toHaveValue(database.title);
  const close = page.getByRole("button", { name: "關閉這個窗格", exact: true });
  if (await close.count()) { await close.click(); await expect(page.locator(".secondary-pane")).toHaveCount(0); }
  const original = service.ctx.getNote(rows[0].id).title;
  await page.getByRole("button", { name: "檢視 " + original, exact: true }).click();
  await expect(secondaryTitle()).toHaveValue(original);
  gate = deferred(); const started = deferred();
  await page.route("**/api/notes/" + rows[0].id, async route => {
    if (route.request().method() !== "PATCH") return route.continue();
    started.resolve(); await gate.promise; await route.continue();
  });
  await secondaryTitle().fill(name);
  await page.locator(".secondary-toolbar").click();
  await started.promise;
}
async function requestAnotherPane() {
  const card = page.getByRole("button", { name: "檢視 " + rows[1].title, exact: true });
  await card.focus(); await card.press("Enter");
}
async function restore() {
  await page.keyboard.press("Control+k");
  const input = page.getByRole("combobox", { name: "搜尋與指令", exact: true });
  await expect(input).toBeVisible(); await input.fill("> 工作區排列");
  await page.getByRole("option").filter({ hasText: "工作區排列" }).click();
  await page.getByRole("button", { name: "開啟工作區 Restored layout", exact: true }).click();
}
async function settle(name) {
  for(let i=0;i<frames;i++)await page.evaluate(()=>new Promise(done=>requestAnimationFrame(done)));
  gate.resolve();
  await expect.poll(() => service.ctx.getNote(rows[0].id).title).toBe(name);
  await expect(page.locator(".save-status")).toHaveAttribute("data-state", "saved", { timeout: 15000 });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.unroute("**/api/notes/" + rows[0].id);
}
try {
  await prepare("Saved before close "+suffix);
  await requestAnotherPane();
  await page.getByRole("button", { name: "關閉這個窗格", exact: true }).click();
  await settle("Saved before close "+suffix);
  const afterClose = await page.locator(".secondary-pane").count();
  results.push({ flow: "Pending pane replacement followed by close stays closed and saves the title", pass: afterClose === 0, paneCount: afterClose });
  await page.screenshot({ path: join(output, "close-pending-replacement.png") });

  await prepare("Saved before restore "+suffix);
  await requestAnotherPane();
  await restore(); await settle("Saved before restore "+suffix);
  const afterRestore = await secondaryTitle().count() ? await secondaryTitle().inputValue() : null;
  results.push({ flow: "Restoring a layout supersedes an earlier pending pane replacement", pass: afterRestore === rows[2].title, title: afterRestore });
  await page.screenshot({ path: join(output, "restore-pending-replacement.png") });

  await prepare("Saved before latest restore "+suffix);
  await page.getByRole("button", { name: "關閉這個窗格", exact: true }).click();
  await restore(); await settle("Saved before latest restore "+suffix);
  const afterLateClose = await secondaryTitle().count() ? await secondaryTitle().inputValue() : null;
  results.push({ flow: "A later restore wins over a close still waiting for the title save", pass: afterLateClose === rows[2].title, title: afterLateClose });
  await page.screenshot({ path: join(output, "restore-pending-close.png") });
  await writeFile(join(output, "results.json"), JSON.stringify({ results, errors }, null, 2));
  console.log(JSON.stringify({ results, errors }, null, 2));
  assert.deepEqual(results.map(result => result.pass), [true, true, true]);
  assert.deepEqual(errors, []);
} catch (error) {
  await page.screenshot({ path: join(output, "failure.png") }).catch(() => {});
  await writeFile(join(output, "results.json"), JSON.stringify({ results, errors, failure: String(error) }, null, 2));
  throw error;
} finally {
  gate?.resolve(); await browser.close(); await service.close(); await rm(dataDir, { recursive: true, force: true });
}

}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1]))await runReadingRaces();
