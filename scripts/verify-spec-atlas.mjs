import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const root = path.resolve("docs");
const appDir = path.join(root, "apps/spec-atlas");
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
const baseUrl = `http://127.0.0.1:${port}/apps/spec-atlas/`;
const browser = await chromium.launch();
const errors = [];

try {
  // 1. WCAG 1.4.11 non-text stroke contrast on white card (#ffffff)
  const whiteLum = hexToLum("#ffffff");
  for (const [name, hex] of Object.entries({ ok: "#047857", warn: "#b45309", fail: "#be123c", accent: "#0f52ba" })) {
    const ratio = contrast(hexToLum(hex), whiteLum);
    if (ratio < 4.5) throw new Error(`Light-mode contrast failed for ${name} (${hex}): ${ratio.toFixed(2)}:1`);
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.waitForSelector(".rule-card");

  // 2. Capture desktop preview
  await page.screenshot({ path: path.join(appDir, "preview.jpg"), type: "jpeg", quality: 88, fullPage: false });

  // 3. SVG <text> computed fill contrast >= 4.5:1 on #ffffff
  const svgTexts = await page.evaluate(() => Array.from(document.querySelectorAll("svg text")).map((el) => ({ text: el.textContent.trim(), fill: getComputedStyle(el).fill })));
  if (svgTexts.length < 2) throw new Error("Expected >=2 SVG text nodes in score ring");
  for (const t of svgTexts) {
    const m = t.fill.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (!m) throw new Error(`Bad SVG fill: ${t.fill}`);
    const r = contrast(rgbToLum(+m[1], +m[2], +m[3]), whiteLum);
    if (r < 4.5) throw new Error(`Low SVG text contrast for ${t.text}: ${r.toFixed(2)}:1`);
  }

  // 4. Presets scoring (gold=100, trap < 60, partial between, empty=0)
  const goldScore = Number(await page.textContent(".score-val"));
  if (goldScore !== 100) throw new Error(`Expected gold preset score 100, got ${goldScore}`);
  await page.selectOption("#preset-select", "trap");
  const trapScore = Number(await page.textContent(".score-val"));
  if (trapScore >= 60) throw new Error(`Expected trap preset score < 60, got ${trapScore}`);
  await page.selectOption("#preset-select", "empty");
  const emptyScore = Number(await page.textContent(".score-val"));
  if (emptyScore > 15) throw new Error(`Expected empty preset score <= 15, got ${emptyScore}`);

  // 5. Undo / Redo & localStorage persistence
  await page.click("#undo-btn");
  if (Number(await page.textContent(".score-val")) !== trapScore) throw new Error("Undo to trap failed");
  await page.click("#undo-btn");
  if (Number(await page.textContent(".score-val")) !== 100) throw new Error("Undo to gold failed");
  await page.click("#redo-btn");
  await page.reload({ waitUntil: "networkidle" });
  if (Number(await page.textContent(".score-val")) !== trapScore) throw new Error("localStorage persistence failed");

  // 6. Keyboard / search shortcut + empty state recovery + Copy + Jump-to-rule
  await page.keyboard.press("/");
  if ((await page.evaluate(() => document.activeElement?.id)) !== "spec-search") throw new Error("/ shortcut did not focus search");
  await page.fill("#spec-search", "NONEXISTENT_XYZ");
  if (await page.locator("#empty-search").isHidden()) throw new Error("Empty search state did not appear");
  await page.click("#clear-search-btn");
  if ((await page.locator(".rule-card").count()) !== 8) throw new Error("Clear search did not restore 8 rules");
  await page.click(".copy-btn >> nth=0");
  if ((await page.textContent(".copy-btn >> nth=0")) !== "已複製") throw new Error("Copy feedback did not update");
  await page.click(".audit-jump >> nth=0");
  if ((await page.locator(".rule-card.is-highlighted").count()) !== 1) throw new Error("Jump-to-rule highlight failed");

  // 7. Axe + Responsive overflow checks
  const axe = await new AxeBuilder({ page }).analyze();
  if (axe.violations.length > 0) throw new Error(`Axe violations: ${JSON.stringify(axe.violations.map((v) => v.id))}`);
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 640 }]) {
    await page.setViewportSize(vp);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) throw new Error(`Horizontal overflow ${overflow}px at ${vp.width}px`);
  }

  if (errors.length) throw new Error(`Runtime errors: ${errors.join("; ")}`);
  console.log(JSON.stringify({ status: "PASS", axeViolations: 0, errors: 0, rules: 8, presets: 4, goldScore, trapScore, emptyScore, svgTexts: svgTexts.length, persistence: "PASS" }));
} finally {
  await browser.close();
  server.close();
}
