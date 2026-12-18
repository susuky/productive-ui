#!/usr/bin/env node
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const APP_DIR = path.resolve("docs/apps/audit-lens");
const UPDATE_PREVIEW = process.argv.includes("--update-preview");
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".jpg": "image/jpeg" };

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  const filePath = path.join(APP_DIR, rel);
  if (!filePath.startsWith(APP_DIR) || !fs.existsSync(filePath)) {
    res.writeHead(404); res.end("Not found"); return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}/`;

const browser = await chromium.launch();
const errors = [];
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console: ${m.text()}`); });

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.waitForSelector(".finding-card");

  if (UPDATE_PREVIEW) {
    await page.screenshot({ path: path.join(APP_DIR, "preview.jpg"), type: "jpeg", quality: 88 });
  }

  // 1. Initial SaaS Docs metrics & 7-bot matrix & SVG clipPath
  const initState = await page.evaluate(() => ({
    rate: document.getElementById("kpi-rate").textContent.trim(),
    llms: document.getElementById("kpi-llms").textContent.trim(),
    bots: document.querySelectorAll("#bot-grid .bot-cell").length,
    cards: document.querySelectorAll(".finding-card").length,
    svgRects: document.querySelectorAll("#delta-bar-segments rect").length,
    hasClip: Boolean(document.getElementById("audit-delta-clip")),
  }));
  if (initState.rate !== "83%" || initState.bots !== 7 || initState.cards !== 6 || !initState.hasClip || initState.svgRects < 2) {
    throw new Error(`Unexpected initial state: ${JSON.stringify(initState)}`);
  }

  // 2. Preset switch -> ecommerce-split & regression filter
  await page.click('.preset-btn[data-preset="ecommerce-split"]');
  const regCount = await page.textContent("#cnt-reg");
  if (regCount.trim() !== "1") throw new Error(`Expected 1 regression in ecommerce-split, got ${regCount}`);
  await page.click('.pill-btn[data-diff="regression"]');
  const regCards = await page.locator(".finding-card").count();
  if (regCards !== 1) throw new Error(`Expected 1 filtered regression card, got ${regCards}`);

  // 3. Triage + note + undo/redo + reload persistence
  await page.click('.triage-btn[data-triage="scheduled"]');
  await page.fill("#triage-note", "安排於 v2.4 補上活動頁描述");
  const triageBtnsEnabled = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".triage-btn")).every((b) => !b.disabled) && !document.getElementById("undo-btn").disabled
  );
  if (!triageBtnsEnabled) throw new Error("Triage buttons or Undo disabled unexpectedly after note input");

  await page.click("#undo-btn");
  const noteAfterUndo = await page.inputValue("#triage-note");
  if (noteAfterUndo !== "") throw new Error(`Expected empty note after Undo, got "${noteAfterUndo}"`);
  await page.click("#redo-btn");
  const noteAfterRedo = await page.inputValue("#triage-note");
  if (!noteAfterRedo.includes("v2.4")) throw new Error(`Expected note restored after Redo, got "${noteAfterRedo}"`);

  await page.reload({ waitUntil: "networkidle" });
  await page.waitForSelector(".finding-card");
  const persistedNote = await page.inputValue("#triage-note");
  const persistedStatus = await page.getAttribute('.triage-btn[data-triage="scheduled"]', "aria-pressed");
  if (!persistedNote.includes("v2.4") || persistedStatus !== "true") {
    throw new Error(`Persistence failed: note="${persistedNote}", scheduled="${persistedStatus}"`);
  }

  // 4. Real audit.py JSON import test
  await page.click("#import-btn");
  const beforeJson = JSON.stringify({
    seed_url: "https://demo.example/",
    audited_at: "2026-12-01T00:00:00Z",
    llms_txt: { status: "html_fallback", present: false, html_fallback: true },
    pages: [{ robots_policies: { Googlebot: { allowed: true }, bingbot: { allowed: false }, "OAI-SearchBot": { allowed: false }, "Claude-SearchBot": { allowed: true }, PerplexityBot: { allowed: true }, GPTBot: { allowed: false }, ClaudeBot: { allowed: false } } }],
    findings: [
      { code: "crawler_disallowed", severity: "high", url: "https://demo.example/", detail: "bingbot blocked" },
      { code: "llms_txt_html_fallback", severity: "review", url: "https://demo.example/llms.txt", detail: "HTML fallback" }
    ]
  });
  const afterJson = JSON.stringify({
    seed_url: "https://demo.example/",
    audited_at: "2026-12-18T00:00:00Z",
    llms_txt: { status: "html_fallback", present: false, html_fallback: true },
    pages: [{ robots_policies: { Googlebot: { allowed: true }, bingbot: { allowed: true }, "OAI-SearchBot": { allowed: true }, "Claude-SearchBot": { allowed: true }, PerplexityBot: { allowed: true }, GPTBot: { allowed: false }, ClaudeBot: { allowed: false } } }],
    findings: [
      { code: "llms_txt_html_fallback", severity: "review", url: "https://demo.example/llms.txt", detail: "HTML fallback" }
    ]
  });
  await page.fill("#import-before", beforeJson);
  await page.fill("#import-after", afterJson);
  await page.click("#import-apply");
  const importedCheck = await page.evaluate(() => ({
    rate: document.getElementById("kpi-rate").textContent.trim(),
    llms: document.getElementById("kpi-llms").textContent.trim(),
    fixedBots: document.querySelectorAll(".bot-cell.bot-fixed").length,
  }));
  if (importedCheck.rate !== "50%" || importedCheck.llms !== "HTML Soft-404" || importedCheck.fixedBots !== 2) {
    throw new Error(`Import diff check failed: ${JSON.stringify(importedCheck)}`);
  }

  // 4b. Wave 22 regression: non-object JSON rejected with clear Chinese error
  await page.click("#import-btn");
  await page.fill("#import-before", "[]");
  await page.fill("#import-after", "null");
  await page.click("#import-apply");
  const errMsg = (await page.textContent("#import-error")).trim();
  if (!errMsg.includes("物件格式")) {
    throw new Error(`Expected Chinese plain-object error, got "${errMsg}"`);
  }

  // 4c. Wave 22 regression: duplicate code::url findings do not collide or distort resolution rate
  await page.fill("#import-before", JSON.stringify({
    seed_url: "https://dup.example/",
    findings: [
      { code: "crawler_disallowed", severity: "high", url: "https://dup.example/", detail: "OAI-SearchBot blocked" },
      { code: "crawler_disallowed", severity: "high", url: "https://dup.example/", detail: "PerplexityBot blocked" }
    ]
  }));
  await page.fill("#import-after", JSON.stringify({ seed_url: "https://dup.example/", findings: [] }));
  await page.click("#import-apply");
  const dupCheck = await page.evaluate(() => ({
    rate: document.getElementById("kpi-rate").textContent.trim(),
    cards: document.querySelectorAll(".finding-card").length,
    sub: document.getElementById("kpi-delta-sub").textContent.trim(),
  }));
  if (dupCheck.rate !== "100%" || dupCheck.cards !== 2 || !dupCheck.sub.includes("2 / 2")) {
    throw new Error(`Duplicate code::url collision regression failed: ${JSON.stringify(dupCheck)}`);
  }

  // 4d. Wave 22 regression: re-importing clears stale custom::* triage notes
  await page.fill("#triage-note", "舊自訂報告備註");
  await page.click("#import-btn");
  await page.fill("#import-before", JSON.stringify({
    seed_url: "https://dup.example/",
    findings: [
      { code: "crawler_disallowed", severity: "high", url: "https://dup.example/", detail: "OAI-SearchBot blocked" }
    ]
  }));
  await page.fill("#import-after", JSON.stringify({ seed_url: "https://dup.example/", findings: [] }));
  await page.click("#import-apply");
  const clearedNote = await page.inputValue("#triage-note");
  if (clearedNote !== "") {
    throw new Error(`Expected stale custom triage note to be cleared on re-import, got "${clearedNote}"`);
  }

  // Switch back to saas-docs for clean Axe & responsive checks
  await page.click('.preset-btn[data-preset="saas-docs"]');

  // 5. Axe accessibility audit
  const axe = await new AxeBuilder({ page }).analyze();
  if (axe.violations.length > 0) {
    throw new Error(`Axe violations: ${JSON.stringify(axe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })))}`);
  }

  // 6. Responsive overflow + 200% zoom checks
  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 640 }]) {
    await page.setViewportSize(vp);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) throw new Error(`Horizontal overflow ${overflow}px at ${vp.width}x${vp.height}`);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => { document.documentElement.style.fontSize = "32px"; });
  const zoomOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (zoomOverflow > 1) throw new Error(`Horizontal overflow ${zoomOverflow}px at 200% text zoom`);

  if (errors.length > 0) throw new Error(`Runtime errors: ${errors.join("; ")}`);

  console.log(JSON.stringify({
    status: "PASS",
    axeViolations: 0,
    errors: 0,
    bots: initState.bots,
    presets: 3,
    saasRate: initState.rate,
    importDiff: "PASS",
    persistence: "PASS",
    zoom200: "PASS",
  }));
} finally {
  await browser.close();
  server.close();
}
