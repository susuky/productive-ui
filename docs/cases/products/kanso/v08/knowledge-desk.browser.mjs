import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium, expect } from "@playwright/test";
import { startKanso } from "../server/index.mjs";

delete process.env.KANSO_ACCESS_TOKEN;
const dir = await mkdtemp(join(tmpdir(), "kanso-knowledge-desk-"));
const evidence = resolve("artifacts/knowledge-desk");
await mkdir(evidence, { recursive: true });
const app = await startKanso({ dataDir: dir, host: "127.0.0.1", port: 0, previewPort: 0, seed: false });
const book = app.ctx.createNotebook({ id: "desk-book", name: "研究" });
for (let i = 0; i < 28; i++) {
  app.ctx.createNote({
    id: "desk-" + i, title: i === 0 ? "接續閱讀的來源" : "研究筆記 " + i,
    kind: "document", notebook_id: book.id, favorite: i === 0,
    content: { blocks: [{ id: "text-" + i, type: "paragraph", content: "留下可以重新啟動思考的問題與證據。" }] },
  });
  app.ctx.db.prepare("update notes set updated_at=? where id=?").run(new Date(Date.UTC(2026, 11, 1) - i * 60000).toISOString(), "desk-" + i);
}
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, serviceWorkers: "block" });
const errors = [];
page.on("pageerror", error => errors.push(error.message));
try {
  await page.goto("http://127.0.0.1:" + app.port + "/");
  await expect(page).toHaveURL(/view=home/);
  await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy", "false");
  const feature = await page.locator(".desk-feature-open h2").innerText();
  const destination = page.locator('.desk-record-open[data-desk-note="desk-27"]');
  await destination.scrollIntoViewIfNeeded();
  const scroll = await page.locator(".knowledge-desk").evaluate(element => element.scrollTop);
  await destination.click();
  await expect(page.getByLabel("筆記標題", { exact: true })).toHaveValue("研究筆記 27");
  await page.getByRole("button", { name: "上一頁", exact: true }).click();
  await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy", "false");
  await expect(destination).toBeFocused();
  await expect(page.locator(".desk-feature-open h2")).toHaveText(feature);
  assert.equal(await page.locator(".knowledge-desk").evaluate(element => element.scrollTop), scroll);
  assert.ok(await destination.evaluate(element => {
    const box = element.getBoundingClientRect(), view = element.closest(".knowledge-desk").getBoundingClientRect();
    return box.top >= view.top && box.bottom <= view.bottom;
  }));
  console.log("PASS scrolled return retains the original result, focus and reading anchor");

  const search = page.getByLabel("搜尋全部知識");
  await search.fill("研究筆記 17");
  await expect(page.locator(".desk-record-open")).toHaveCount(1);
  await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy", "false");
  await search.dispatchEvent("keydown", { key: "Enter", code: "Enter", isComposing: true, bubbles: true });
  await expect(page).toHaveURL(/view=home/);
  await search.press("ArrowDown");
  await expect(page.locator(".desk-record-open")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("筆記標題", { exact: true })).toHaveValue("研究筆記 17");
  await page.getByLabel("筆記標題", { exact: true }).fill("研究筆記 17：已整理");
  await page.locator(".brand-home").click();
  await expect(search).toHaveValue("研究筆記 17");
  await expect(page.locator(".desk-record-open")).toContainText("研究筆記 17：已整理");
  await expect(page.locator(".desk-record-open")).toBeFocused();
  await page.reload();
  await expect(search).toHaveValue("研究筆記 17");
  await expect(page.locator(".desk-records")).toHaveAttribute("aria-busy", "false");
  await expect(page.locator(".desk-record-open")).toHaveCount(1);
  await expect(page.locator(".desk-record-open")).toContainText("研究筆記 17：已整理");
  console.log("PASS IME, keyboard opening, edited return and reload persistence");

  await page.setViewportSize({ width: 390, height: 600 });
  await page.locator(".desk-record-open").click();
  await expect(page.getByRole("button", { name: "返回探索", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "返回探索", exact: true }).click();
  await expect(search).toHaveValue("研究筆記 17");
  await search.fill("沒有這一篇");
  await expect(page.locator(".desk-empty")).toContainText("沒有符合的筆記");
  await page.locator(".desk-empty").getByRole("button", { name: "清除篩選" }).click();
  await expect(search).toHaveValue("");
  const create = page.locator(".desk-create");
  await expect(create).toHaveAccessibleName("新增筆記");
  assert.ok(await create.evaluate(element => {
    const b = element.getBoundingClientRect(), hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
    return b.width >= 44 && b.height >= 44 && !!hit && (element === hit || element.contains(hit));
  }));
  await page.screenshot({ path: join(evidence, "short-phone.png") });
  console.log("PASS short-phone return, empty-result recovery and named touch action");
  assert.deepEqual(errors, []);
} catch (error) {
  await page.screenshot({ path: join(evidence, "failure.png") }).catch(() => {});
  throw error;
} finally {
  await browser.close();
  await app.close();
  await rm(dir, { recursive: true, force: true });
}
