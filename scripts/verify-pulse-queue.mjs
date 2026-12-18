import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const root = path.resolve("docs");
const appDir = path.join(root, "apps/pulse-queue");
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
const baseUrl = `http://127.0.0.1:${port}/apps/pulse-queue/`;
const browser = await chromium.launch();
const errors = [];

try {
  const whiteLum = hexToLum("#ffffff");
  for (const [name, hex] of Object.entries({ accent: "#1d4ed8", ok: "#047857", warn: "#b45309", danger: "#b91c1c", muted: "#475569" })) {
    const ratio = contrast(hexToLum(hex), whiteLum);
    if (ratio < 4.5) throw new Error(`Contrast failed for ${name} (${hex}): ${ratio.toFixed(2)}:1`);
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.waitForSelector(".feed-card");

  const previewPath = path.join(appDir, "preview.jpg");
  if (updatePreview || !fs.existsSync(previewPath)) {
    await page.screenshot({ path: previewPath, type: "jpeg", quality: 88, fullPage: false });
  }

  // Verify <= 3 metadata tokens per card
  const maxMetaTokens = await page.evaluate(() => Math.max(...Array.from(document.querySelectorAll(".feed-card .card-meta")).map((el) => el.children.length)));
  if (maxMetaTokens > 3) throw new Error(`Too many metadata tokens per card: ${maxMetaTokens}`);

  // Verify SVG clipPath + text contrast
  if ((await page.locator("svg clipPath#queue-progress-clip").count()) !== 1) {
    throw new Error("Expected SVG clipPath#queue-progress-clip");
  }
  const svgTexts = await page.evaluate(() => Array.from(document.querySelectorAll("svg text")).map((el) => ({ text: el.textContent.trim(), fill: getComputedStyle(el).fill })));
  if (svgTexts.length < 1) throw new Error("Expected >=1 SVG text node");
  for (const t of svgTexts) {
    const m = t.fill.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (!m) throw new Error(`Bad SVG fill: ${t.fill}`);
    const r = contrast(rgbToLum(+m[1], +m[2], +m[3]), whiteLum);
    if (r < 4.5) throw new Error(`Low SVG text contrast: ${r.toFixed(2)}:1`);
  }

  // Initial pending count = 7
  const initPending = Number(await page.textContent("#count-pending"));
  if (initPending !== 7) throw new Error(`Expected 7 pending items, got ${initPending}`);

  // Keyboard navigation J -> A (approve) -> auto-advance -> Z (undo) -> Y (redo)
  await page.keyboard.press("j");
  const secondTitle = await page.textContent(".detail-title");
  if (!secondTitle.includes("金鑰輪換")) throw new Error(`Expected 2nd item after J, got ${secondTitle}`);

  await page.keyboard.press("a");
  if (Number(await page.textContent("#count-pending")) !== 6) throw new Error("Keyboard approve (A) failed");
  await page.keyboard.press("z");
  if (Number(await page.textContent("#count-pending")) !== 7) throw new Error("Keyboard undo (Z) failed");
  await page.keyboard.press("y");
  if (Number(await page.textContent("#count-pending")) !== 6) throw new Error("Keyboard redo (Y) failed");

  // Input focus guard: typing "a" inside note must NOT trigger approve, AND primary dock buttons must stay enabled
  await page.fill("#detail-note", "alpha note test");
  if (Number(await page.textContent("#count-pending")) !== 6) throw new Error("Shortcut fired while typing in textarea");
  if (await page.isDisabled("#act-approve") || await page.isDisabled("#act-snooze") || await page.isDisabled("#act-escalate")) {
    throw new Error("Primary triage dock buttons were incorrectly disabled after typing in #detail-note");
  }
  if (await page.isDisabled("#undo-btn")) {
    throw new Error("Undo button should be enabled after typing in #detail-note");
  }

  // Blur textarea, batch approve low-risk P2 (3 items -> pending 6 -> 3)
  await page.locator("#batch-p2-btn").click();
  if (Number(await page.textContent("#count-pending")) !== 3) {
    throw new Error(`Expected 3 pending after batch P2 approve, got ${await page.textContent("#count-pending")}`);
  }

  // Escalate & Snooze via dock buttons
  await page.click("#act-escalate");
  await page.click("#act-snooze");
  const afterActionsPending = Number(await page.textContent("#count-pending"));
  if (afterActionsPending !== 1) throw new Error(`Expected 1 pending after escalate+snooze, got ${afterActionsPending}`);

  // Reload persistence check
  await page.reload({ waitUntil: "networkidle" });
  if (Number(await page.textContent("#count-pending")) !== 1) throw new Error("localStorage persistence failed");

  // Axe accessibility audit
  const axe = await new AxeBuilder({ page }).analyze();
  if (axe.violations.length > 0) throw new Error(`Axe violations: ${JSON.stringify(axe.violations.map((v) => v.id))}`);

  // Mobile thumb-zone hit target check (>= 44x44px) + overflow check across viewports
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 640 }]) {
    await page.setViewportSize(vp);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 0) throw new Error(`Horizontal overflow ${overflow}px at ${vp.width}px`);
    if (vp.width <= 390) {
      const minTarget = await page.evaluate(() => {
        const boxes = Array.from(document.querySelectorAll(".thumb-dock .dock-btn")).map((b) => b.getBoundingClientRect());
        return { minW: Math.min(...boxes.map((x) => x.width)), minH: Math.min(...boxes.map((x) => x.height)) };
      });
      if (minTarget.minW < 44 || minTarget.minH < 44) {
        throw new Error(`Thumb dock target below 44px: ${JSON.stringify(minTarget)}`);
      }
    }
  }

  if (errors.length) throw new Error(`Runtime errors: ${errors.join("; ")}`);
  console.log(JSON.stringify({
    status: "PASS", axeViolations: 0, errors: 0, maxMetaTokens,
    initPending, afterActionsPending, persistence: "PASS", thumbZoneMin44: true
  }));
} finally {
  await browser.close();
  server.close();
}
