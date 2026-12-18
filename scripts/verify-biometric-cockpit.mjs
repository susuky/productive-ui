import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const root = path.resolve("docs");
const appDir = path.join(root, "apps/biometric-cockpit");
const mime = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };

function rgbToLum(r, g, b) {
  const [rs, gs, bs] = [r, g, b].map((v) => { const n = v / 255; return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}
function hexToLum(hex) {
  const c = hex.replace("#", "");
  return rgbToLum(parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16));
}
function contrastRatioLum(l1, l2) {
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
  const bgLum = hexToLum("#0b0e12");
  const palette = { deep: "#6366f1", rem: "#c084fc", light: "#64748b", lightStroke: "#94a3b8", awake: "#fbbf24", stress: "#2dd4bf" };
  for (const [name, hex] of Object.entries(palette)) {
    const ratio = contrastRatioLum(hexToLum(hex), bgLum);
    if (ratio < 3.0) throw new Error(`WCAG 1.4.11 contrast failed for ${name} (${hex}): ${ratio.toFixed(2)}:1`);
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.waitForSelector("#rings-panel .ring-card");

  // 2. Wave 12 Guard: Every visible SVG <text> computed fill must have >= 4.5:1 contrast vs #0b0e12
  const svgTextFills = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("svg text")).map((el) => ({
      text: el.textContent.trim(),
      fill: getComputedStyle(el).fill
    }));
  });
  if (svgTextFills.length < 10) throw new Error(`Expected >=10 SVG text elements, got ${svgTextFills.length}`);
  for (const item of svgTextFills) {
    const m = item.fill.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (!m) throw new Error(`Unexpected SVG text fill for "${item.text}": ${item.fill}`);
    const ratio = contrastRatioLum(rgbToLum(+m[1], +m[2], +m[3]), bgLum);
    if (ratio < 4.5) throw new Error(`Low SVG text contrast for "${item.text}": ${item.fill} (${ratio.toFixed(2)}:1)`);
  }

  // Capture fresh desktop preview
  await page.screenshot({ path: path.join(appDir, "preview.jpg"), type: "jpeg", quality: 88, fullPage: false });

  // 3. Defect #1: SVG roving tabindex + ArrowRight scrubbing + :focus-visible computed stroke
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
  const focusStyle = await sleepNodes.nth(1).evaluate((el) => {
    const cs = getComputedStyle(el);
    return { stroke: cs.stroke, cursor: cs.cursor, matchesFV: el.matches(":focus-visible") };
  });
  if (!focusStyle.matchesFV || focusStyle.stroke !== "rgb(237, 242, 247)" || focusStyle.cursor !== "pointer") {
    throw new Error(`SVG :focus-visible style mismatch: ${JSON.stringify(focusStyle)}`);
  }

  // 4. Wave 12 Guard: Sleep summary tab renders non-zero bar heights
  await page.click("[data-sleep-mode=\"summary\"]");
  const barBoxes = await page.locator("#sleep-chart-stage .stage-bar-fill").evaluateAll((els) => els.map((e) => {
    const r = e.getBoundingClientRect();
    return { w: r.width, h: r.height };
  }));
  if (barBoxes.length < 4 || barBoxes.some((b) => b.h < 10 || b.w <= 0)) {
    throw new Error(`Sleep summary bars collapsed: ${JSON.stringify(barBoxes)}`);
  }
  await page.click("[data-sleep-mode=\"timeline\"]");

  // 5. Defect #2: Real view switching + aria-disabled stubs + 7-day edge cases (12/15 null score & missing sensor)
  if ((await page.locator(".nav-item[aria-disabled=\"true\"]").count()) < 4) throw new Error("Expected >=4 aria-disabled external stubs");
  await page.click(".nav-item[data-view=\"analytics\"]");
  if ((await page.locator("#trend-table tbody tr").count()) !== 7) throw new Error("Expected 7 rows in analytics table");
  const missingRowText = await page.locator("#trend-table tbody tr").nth(3).textContent();
  if (!missingRowText.includes("2026/12/15") || !missingRowText.includes("缺漏") || missingRowText.includes("0%")) {
    throw new Error(`2026/12/15 analytics row mismatch: ${missingRowText}`);
  }
  await page.click(".nav-item[data-view=\"coach\"]");
  if ((await page.locator("#coach-grid .coach-card").count()) < 3) throw new Error("Expected >=3 coach cards");
  await page.click(".nav-item[data-view=\"health\"]");

  for (let i = 0; i < 3; i++) await page.click("#prev-day");
  const missingRingText = await page.locator("#rings-panel .ring-card").first().textContent();
  if (!missingRingText.includes("—") || missingRingText.includes("0%")) throw new Error(`2026/12/15 sleep ring mismatch: ${missingRingText}`);
  if ((await page.locator("#sleep-chart-stage .empty-chart-state").count()) !== 1) throw new Error("Missing empty-chart-state on 2026/12/15");
  for (let i = 0; i < 3; i++) await page.click("#next-day");

  // 6. Defect #3: Input validation, focus restoration, multi-step Undo/Redo, localStorage persistence
  await page.click("#open-log-btn");
  await page.fill("#input-intake", "99999");
  await page.click("#quick-log-form button[type=\"submit\"]");
  if (!(await page.textContent("#log-error")).includes("0 至 10000")) throw new Error("Missing validation error");
  await page.fill("#input-intake", "2100");
  await page.fill("#input-grip-l", "50.5");
  await page.click("#quick-log-form button[type=\"submit\"]");
  if ((await page.evaluate(() => document.activeElement?.id)) !== "open-log-btn") throw new Error("Focus not restored");
  await page.click("#open-log-btn");
  await page.fill("#input-intake", "2400");
  await page.click("#quick-log-form button[type=\"submit\"]");
  await page.click("#undo-btn");
  if (!(await page.textContent("#telemetry-logged")).includes("2,100")) throw new Error("Undo 1 failed");
  await page.click("#undo-btn");
  if (!(await page.textContent("#telemetry-logged")).includes("尚未補登")) throw new Error("Undo 2 failed");
  await page.click("#redo-btn");
  await page.reload({ waitUntil: "networkidle" });
  if (!(await page.textContent("#telemetry-logged")).includes("2,100")) throw new Error("localStorage reload persistence failed");

  // 7. Axe + Responsive overflow checks
  const axe = await new AxeBuilder({ page }).analyze();
  if (axe.violations.length > 0) throw new Error(`Axe violations: ${JSON.stringify(axe.violations.map((v) => v.id))}`);
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 640 }]) {
    await page.setViewportSize(vp);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) throw new Error(`Horizontal overflow ${overflow}px at ${vp.width}px`);
  }

  if (errors.length) throw new Error(`Runtime errors: ${errors.join("; ")}`);
  console.log(JSON.stringify({ status: "PASS", axeViolations: 0, errors: 0, days: 7, svgTextCount: svgTextFills.length, svgFocusVisible: "PASS", summaryBars: "PASS", missingNull: "PASS", wcag1411: "PASS" }));
} finally {
  await browser.close();
  server.close();
}
