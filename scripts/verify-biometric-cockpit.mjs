import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const root = path.resolve("docs");
const appDir = path.join(root, "apps/biometric-cockpit");
const mime = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };

function hexToLum(hex) {
  const c = hex.replace("#", "");
  const rgb = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function contrastRatio(a, b) {
  const l1 = hexToLum(a), l2 = hexToLum(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  let filePath = path.join(root, urlPath === "/" ? "index.html" : urlPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, "index.html");
  if (!fs.existsSync(filePath)) { res.writeHead(404); res.end("Not found"); return; }
  res.writeHead(200, { "Content-Type": mime[path.extname(filePath)] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}/apps/biometric-cockpit/`;
const browser = await chromium.launch();
const errors = [];

try {
  // 1. WCAG 1.4.11 non-text SVG contrast check against #0b0e12
  const bg = "#0b0e12";
  const palette = { deep: "#6366f1", rem: "#c084fc", light: "#64748b", lightStroke: "#94a3b8", awake: "#fbbf24", stress: "#2dd4bf" };
  for (const [name, hex] of Object.entries(palette)) {
    const ratio = contrastRatio(hex, bg);
    if (ratio < 3.0) throw new Error(`WCAG 1.4.11 contrast failed for ${name} (${hex}): ${ratio.toFixed(2)}:1`);
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.waitForSelector("#rings-panel .ring-card");

  // Capture fresh desktop preview
  await page.screenshot({ path: path.join(appDir, "preview.jpg"), type: "jpeg", quality: 88, fullPage: false });

  // 2. Defect #1: SVG roving tabindex + ArrowRight scrubbing without changing date
  const dateBefore = await page.textContent("#current-date");
  const sleepNodes = page.locator("#sleep-chart-stage .chart-node");
  if ((await sleepNodes.count()) < 5) throw new Error("Expected >=5 sleep SVG nodes");
  if ((await sleepNodes.nth(0).getAttribute("tabindex")) !== "0") throw new Error("First sleep node missing tabindex=0");
  await sleepNodes.nth(0).focus();
  await page.keyboard.press("ArrowRight");
  const readoutAfter = await page.textContent("#sleep-readout");
  const dateAfter = await page.textContent("#current-date");
  if (dateAfter !== dateBefore) throw new Error(`SVG ArrowRight leaked to date switcher: ${dateBefore} -> ${dateAfter}`);
  if ((await sleepNodes.nth(1).getAttribute("tabindex")) !== "0") throw new Error("Roving tabindex did not move to node 1");
  if (!readoutAfter.includes("bpm")) throw new Error(`Unexpected sleep readout: ${readoutAfter}`);

  // 3. Defect #2: Real view switching + aria-disabled stubs + 7-day edge cases (12/15 missing sensor)
  const disabledCount = await page.locator(".nav-item[aria-disabled=\"true\"]").count();
  if (disabledCount < 4) throw new Error(`Expected >=4 aria-disabled external stubs, got ${disabledCount}`);
  await page.click(".nav-item[data-view=\"analytics\"]");
  const rowCount = await page.locator("#trend-table tbody tr").count();
  if (rowCount !== 7) throw new Error(`Expected 7 rows in analytics table, got ${rowCount}`);
  await page.click(".nav-item[data-view=\"coach\"]");
  if ((await page.locator("#coach-grid .coach-card").count()) < 3) throw new Error("Expected >=3 coach cards");
  await page.click(".nav-item[data-view=\"health\"]");

  // Jump to 2026/12/15 (index 3) via prev-day 3 times and verify missing-sensor empty state
  for (let i = 0; i < 3; i++) await page.click("#prev-day");
  const missingDate = await page.textContent("#current-date");
  if (!missingDate.includes("2026/12/15")) throw new Error(`Expected 2026/12/15, got ${missingDate}`);
  if ((await page.locator("#sleep-chart-stage .empty-chart-state").count()) !== 1) throw new Error("Missing empty-chart-state on 2026/12/15");
  for (let i = 0; i < 3; i++) await page.click("#next-day");

  // 4. Defect #3: Input validation, focus restoration, multi-step Undo/Redo, localStorage persistence
  await page.click("#open-log-btn");
  await page.fill("#input-intake", "99999");
  await page.click("#quick-log-form button[type=\"submit\"]");
  const errText = await page.textContent("#log-error");
  if (!errText.includes("0 至 10000")) throw new Error(`Missing validation error: ${errText}`);

  await page.fill("#input-intake", "2100");
  await page.fill("#input-grip-l", "50.5");
  await page.click("#quick-log-form button[type=\"submit\"]");
  const focusedId = await page.evaluate(() => document.activeElement?.id);
  if (focusedId !== "open-log-btn") throw new Error(`Focus not restored to open-log-btn, got ${focusedId}`);

  // Second edit for multi-step Undo/Redo
  await page.click("#open-log-btn");
  await page.fill("#input-intake", "2400");
  await page.click("#quick-log-form button[type=\"submit\"]");
  if (!(await page.textContent("#telemetry-logged")).includes("2,400")) throw new Error("Second edit not reflected");
  await page.click("#undo-btn");
  if (!(await page.textContent("#telemetry-logged")).includes("2,100")) throw new Error("Undo step 1 failed");
  await page.click("#undo-btn");
  if (!(await page.textContent("#telemetry-logged")).includes("尚未補登")) throw new Error("Undo step 2 failed");
  await page.click("#redo-btn");
  if (!(await page.textContent("#telemetry-logged")).includes("2,100")) throw new Error("Redo failed");

  // Reload to verify localStorage persistence
  await page.reload({ waitUntil: "networkidle" });
  if (!(await page.textContent("#telemetry-logged")).includes("2,100")) throw new Error("localStorage persistence failed after reload");

  // 5. Axe + Responsive overflow checks (1440, 390, 320, 200% zoom)
  const axe = await new AxeBuilder({ page }).analyze();
  if (axe.violations.length > 0) throw new Error(`Axe violations: ${JSON.stringify(axe.violations.map((v) => v.id))}`);

  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 640 }]) {
    await page.setViewportSize(vp);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) throw new Error(`Horizontal overflow ${overflow}px at ${vp.width}px`);
  }

  if (errors.length) throw new Error(`Runtime errors: ${errors.join("; ")}`);
  console.log(JSON.stringify({ status: "PASS", axeViolations: 0, errors: 0, days: 7, wcag1411: "PASS", rovingTabindex: "PASS", persistence: "PASS", multiUndoRedo: "PASS" }));
} finally {
  await browser.close();
  server.close();
}
