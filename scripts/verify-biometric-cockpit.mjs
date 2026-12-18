#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const root = path.resolve("docs");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
};

const server = http.createServer((req, res) => {
  let reqPath = (req.url || "/").split("?")[0];
  if (reqPath.endsWith("/")) reqPath += "index.html";
  const filePath = path.join(root, reqPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404); res.end("Not found"); return;
  }
  res.writeHead(200, { "Content-Type": mime[path.extname(filePath)] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const url = `http://127.0.0.1:${port}/apps/biometric-cockpit/`;

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } }); const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });

try {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForSelector(".ring-card");

  // Capture 1440x1000 preview screenshot
  await page.screenshot({ path: path.resolve("docs/apps/biometric-cockpit/preview.jpg"), type: "jpeg", quality: 88, clip: { x: 0, y: 0, width: 1440, height: 1000 } });

  // Verify 5 surgical upgrades on initial state
  const initState = await page.evaluate(() => ({
    date: document.getElementById("current-date").textContent,
    ringsCount: document.querySelectorAll(".ring-card").length,
    vitalsDeltas: Array.from(document.querySelectorAll(".vital-delta")).map((e) => e.textContent),
    loggedInitiallyEmpty: document.getElementById("telemetry-logged").children.length === 0,
    stressBadge: document.getElementById("stress-episode-badge").textContent,
    stressMeta: document.getElementById("stress-updated-meta").textContent,
  }));
  assert.equal(initState.ringsCount, 3, "Expected 3 hero rings");
  assert.equal(initState.vitalsDeltas.length, 6, "Expected 6 baseline deltas");
  assert.equal(initState.loggedInitiallyEmpty, true, "Unlogged fields should stay collapsed");
  assert.match(initState.stressBadge, /高壓時段 0 \/ 3/);
  assert.match(initState.stressMeta, /更新於 21:37/);

  // Test quick-log + Undo + Redo
  await page.click("#open-log-btn");
  await page.fill("#input-intake", "2250");
  await page.fill("#input-grip-l", "51.5");
  await page.click("#quick-log-form button[type=submit]");
  assert.ok((await page.textContent("#telemetry-logged")).includes("2,250 kcal"));
  await page.click("#undo-btn");
  assert.equal(await page.evaluate(() => document.getElementById("telemetry-logged").children.length), 0);
  await page.click("#redo-btn");
  assert.ok((await page.textContent("#telemetry-logged")).includes("2,250 kcal"));

  // Test sleep mode switching & keyboard day navigation
  await page.click("[data-sleep-mode=summary]");
  assert.ok((await page.textContent("#sleep-chart-stage")).includes("深眠"));
  await page.click("[data-sleep-mode=hr]");
  assert.ok(await page.locator("#sleep-chart-stage svg").count() === 1);
  await page.click("[data-sleep-mode=timeline]");
  await page.keyboard.press("ArrowLeft");
  assert.match(await page.textContent("#current-date"), /2026\/12\/17/);
  await page.keyboard.press("ArrowRight");
  assert.match(await page.textContent("#current-date"), /2026\/12\/18/);

  // Axe accessibility audit
  const axe = await new AxeBuilder({ page }).analyze();
  assert.equal(axe.violations.length, 0, `Axe violations: ${JSON.stringify(axe.violations.map((v) => v.id))}`);

  // Responsive overflow checks (1440, 390, 320, 200% text zoom)
  for (const vp of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }, { width: 320, height: 640 }]) {
    await page.setViewportSize(vp);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(overflow <= 0, `Overflow ${overflow}px at ${vp.width}px`);
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => { document.documentElement.style.fontSize = "32px"; });
  const zoomOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(zoomOverflow <= 0, `Overflow ${zoomOverflow}px at 200% text zoom`);

  assert.equal(errors.length, 0, `Errors: ${errors.join("; ")}`);
  console.log(JSON.stringify({ status: "PASS", axeViolations: 0, errors: 0, overflow: 0, previewSaved: true }));
} finally {
  await browser.close();
  server.close();
}
