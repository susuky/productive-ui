import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const root = path.resolve("docs");
const appDir = path.join(root, "apps/plan-foundry");
const updatePreview = process.argv.includes("--update-preview");
const mime = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".jpg": "image/jpeg" };

function rgbToLum(r, g, b) {
  const [rs, gs, bs] = [r, g, b].map((v) => { const n = v / 255; return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}
function hexToLum(hex) {
  const c = hex.replace("#", "");
  return rgbToLum(parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16));
}
function contrast(l1, l2) { return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }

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
const baseUrl = `http://127.0.0.1:${port}/apps/plan-foundry/`;
const browser = await chromium.launch();
const errors = [];

try {
  const whiteLum = hexToLum("#ffffff");
  for (const [name, hex] of Object.entries({ accent: "#1d4ed8", ok: "#047857", warn: "#b45309", muted: "#475569" })) {
    const ratio = contrast(hexToLum(hex), whiteLum);
    if (ratio < 4.5) throw new Error(`Contrast failed for ${name} (${hex}): ${ratio.toFixed(2)}:1`);
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.waitForSelector(".tier-card");

  const previewPath = path.join(appDir, "preview.jpg");
  if (updatePreview || !fs.existsSync(previewPath)) {
    await page.screenshot({ path: previewPath, type: "jpeg", quality: 88, fullPage: false });
  }

  // SVG <text> computed fill contrast on subtle bar background (#f1f5f9)
  const subtleLum = hexToLum("#f1f5f9");
  const svgTexts = await page.evaluate(() => Array.from(document.querySelectorAll("svg text")).map((el) => ({ text: el.textContent.trim(), fill: getComputedStyle(el).fill })));
  if (svgTexts.length < 1) throw new Error("Expected >=1 SVG text node in cost bar");
  for (const t of svgTexts) {
    const m = t.fill.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (!m) throw new Error(`Bad SVG fill: ${t.fill}`);
    const r = contrast(rgbToLum(+m[1], +m[2], +m[3]), subtleLum);
    if (r < 4.5) throw new Error(`Low SVG text contrast for ${t.text}: ${r.toFixed(2)}:1`);
  }

  // Reactive optimal tier switching across all 3 presets
  await page.click('[data-preset="lean"]');
  const leanRec = await page.textContent("#sim-rec-title");
  if (!leanRec.includes("Starter")) throw new Error(`Expected Starter for lean preset, got ${leanRec}`);

  await page.click('[data-preset="growth"]');
  const growthRec = await page.textContent("#sim-rec-title");
  if (!growthRec.includes("Scale")) throw new Error(`Expected Scale for growth preset, got ${growthRec}`);
  const annualPrice = Number((await page.textContent("#sim-monthly")).replace(/[^0-9]/g, ""));

  await page.click('[data-billing="monthly"]');
  const monthlyPrice = Number((await page.textContent("#sim-monthly")).replace(/[^0-9]/g, ""));
  if (Math.round(monthlyPrice * 0.8) !== annualPrice) {
    throw new Error(`Annual 20% discount mismatch: monthly=${monthlyPrice}, annual=${annualPrice}`);
  }

  await page.click('[data-preset="enterprise"]');
  const entRec = await page.textContent("#sim-rec-title");
  if (!entRec.includes("Enterprise")) throw new Error(`Expected Enterprise for enterprise preset, got ${entRec}`);

  // Verify preset-chip aria-pressed reflects billing switch
  await page.click('[data-preset="growth"]');
  if ((await page.getAttribute('[data-preset="growth"]', "aria-pressed")) !== "true") {
    throw new Error("Expected growth preset aria-pressed=true");
  }
  await page.click('[data-billing="monthly"]');
  if ((await page.getAttribute('[data-preset="growth"]', "aria-pressed")) !== "false") {
    throw new Error("Expected growth preset aria-pressed=false after billing switch");
  }

  // Verify Enterprise annualSavings consistency across annual/monthly toggle (no $2 rounding drift)
  await page.click('[data-preset="enterprise"]');
  const entAnnualSave = (await page.textContent("#sim-savings-badge")).match(/\$[\d,]+/)?.[0];
  await page.click('[data-billing="monthly"]');
  const entMonthlySave = (await page.textContent("#sim-savings-badge")).match(/\$[\d,]+/)?.[0];
  if (!entAnnualSave || entAnnualSave !== entMonthlySave) {
    throw new Error(`Enterprise annualSavings drift: annual=${entAnnualSave}, monthly=${entMonthlySave}`);
  }

  // Verify SVG clipPath seamless cost bar
  if ((await page.locator('svg clipPath#cost-bar-clip').count()) !== 1) {
    throw new Error("Expected SVG clipPath#cost-bar-clip");
  }

  // Verify slider drag Undo & stale redoStack clearing
  await page.click('[data-preset="growth"]');
  await page.click('[data-preset="lean"]');
  await page.click("#undo-btn");
  if ((await page.textContent("#seats-out")).trim() !== "45 席") {
    throw new Error("Expected 45 seats after undo");
  }
  if (await page.isDisabled("#redo-btn")) {
    throw new Error("Expected redo button enabled before slider move");
  }
  await page.locator("#seats-slider").fill("100");
  if (!(await page.isDisabled("#redo-btn"))) {
    throw new Error("Stale redoStack was not cleared after slider move");
  }
  await page.click("#undo-btn");
  if ((await page.textContent("#seats-out")).trim() !== "45 席") {
    throw new Error("Slider move could not be undone back to 45 seats");
  }

  // Feature matrix diff-only toggle reduces identical rows (10 -> 8)
  const totalRows = await page.locator("#matrix-body tr").count();
  await page.check("#diff-only-toggle");
  const diffRows = await page.locator("#matrix-body tr").count();
  if (totalRows !== 10 || diffRows >= totalRows) {
    throw new Error(`Diff-only filter failed: total=${totalRows}, diff=${diffRows}`);
  }

  // Matrix live-region announcement check
  const liveAfterDiff = await page.textContent("#live-region");
  if (!liveAfterDiff || !liveAfterDiff.includes("僅顯示差異項目")) {
    throw new Error(`Expected live-region matrix update, got: ${liveAfterDiff}`);
  }

  // Verify $0 snapshot delta uses neutral .delta-even and MAX_SNAPSHOTS=12 cap
  await page.click('[data-preset="lean"]');
  await page.click("#pin-optimal-btn");
  await page.click("#pin-optimal-btn");
  if ((await page.locator(".delta-even").count()) !== 1 || (await page.locator(".delta-up").count()) !== 0) {
    throw new Error("Expected neutral .delta-even for $0 snapshot delta");
  }
  for (let i = 0; i < 12; i++) await page.click("#pin-optimal-btn");
  if ((await page.locator(".snap-card").count()) !== 12) {
    throw new Error(`Expected snapshot cap at 12, got ${await page.locator(".snap-card").count()}`);
  }
  const capMsg = await page.textContent("#live-region");
  if (!capMsg || !capMsg.includes("最多可鎖定 12 筆")) {
    throw new Error(`Expected cap live-region message, got: ${capMsg}`);
  }
  // Clear snapshots via localStorage reset and reload for clean 2-snapshot persistence test
  await page.evaluate(() => window.localStorage.removeItem("plan-foundry-state-v1"));
  await page.reload({ waitUntil: "networkidle" });

  // Pin 2 snapshots, remove 1, Undo, Redo, and verify localStorage persistence
  await page.click('[data-preset="lean"]');
  await page.click("#pin-optimal-btn");
  await page.click('[data-preset="growth"]');
  await page.click("#pin-optimal-btn");
  if ((await page.locator(".snap-card").count()) !== 2) throw new Error("Expected 2 pinned snapshots");
  await page.click(".snap-remove-btn >> nth=1");
  if ((await page.locator(".snap-card").count()) !== 1) throw new Error("Remove snapshot failed");
  await page.click("#undo-btn");
  if ((await page.locator(".snap-card").count()) !== 2) throw new Error("Undo snapshot removal failed");
  await page.reload({ waitUntil: "networkidle" });
  if ((await page.locator(".snap-card").count()) !== 2) throw new Error("localStorage snapshot persistence failed");

  // Axe + Responsive overflow checks
  const axe = await new AxeBuilder({ page }).analyze();
  if (axe.violations.length > 0) throw new Error(`Axe violations: ${JSON.stringify(axe.violations.map((v) => v.id))}`);
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 640 }]) {
    await page.setViewportSize(vp);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) throw new Error(`Horizontal overflow ${overflow}px at ${vp.width}px`);
  }

  if (errors.length) throw new Error(`Runtime errors: ${errors.join("; ")}`);
  console.log(JSON.stringify({ status: "PASS", axeViolations: 0, errors: 0, tiers: 3, totalRows, diffRows, monthlyPrice, annualPrice, snapshots: 2, persistence: "PASS" }));
} finally {
  await browser.close();
  server.close();
}
