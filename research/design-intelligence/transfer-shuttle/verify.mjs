import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { auditInterface } from "../../../skills/productive-ui/scripts/audit-interface.mjs";
import { enlargeText } from "../../../skills/productive-ui/scripts/text-enlargement.mjs";

const dir = path.resolve("research/design-intelligence/transfer-shuttle");
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8" };
const server = http.createServer((req, res) => {
  const file = path.join(dir, req.url === "/" ? "index.html" : req.url.split("?")[0]);
  if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}/`;

const FIXTURE = [
  { trip_id: "SH-20261216-001", route_code: "R1-園區北線", departure_time: "08:00", vehicle_plate: "EAA-1023", driver_name: "林志明", capacity_limit: 20, status: "待派車", dispatch_notes: "第一站停靠東門，\n含輪椅升降" },
  { trip_id: "SH-20261216-002", route_code: "R2-高鐵直達", departure_time: "08:15", vehicle_plate: null, driver_name: null, capacity_limit: 40, status: "已發車", dispatch_notes: "直達站牌 \"B2\", 勿停靠" },
  { trip_id: "SH-20261216-003", route_code: "R3-夜間巡迴", departure_time: "23:50", vehicle_plate: "EAA-8899", driver_name: "陳雅婷", capacity_limit: 12, status: "待派車", dispatch_notes: null },
  { trip_id: "SH-20261216-004", route_code: "R1-園區北線", departure_time: null, vehicle_plate: null, driver_name: "張家豪", capacity_limit: 20, status: "延誤", dispatch_notes: "等待前班交接" },
  { trip_id: "SH-20261216-005", route_code: "R2-高鐵直達", departure_time: "00:15", vehicle_plate: "EAA-3301", driver_name: "王美玲", capacity_limit: 40, status: "待派車", dispatch_notes: "跨午夜班次" },
  { trip_id: "SH-20261216-006", route_code: "R3-夜間巡迴", departure_time: "22:30", vehicle_plate: "EAA-4402", driver_name: "許文傑", capacity_limit: 16, status: "停駛", dispatch_notes: null },
];

const browser = await chromium.launch();
const metrics = {};
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "networkidle" });

  // S1 Empty state
  assert.equal(await page.locator("#emptyState").isVisible(), true);
  assert.equal(await page.locator("#inspector").isVisible(), true);

  // S2 Load 6 boundary rows
  await page.evaluate(d => window.__shuttleApi.load(d), FIXTURE);
  assert.equal(await page.locator(".row").count(), 6);

  // S3 Multi-select 3 heterogeneous rows & measure ΔCanvasY
  const y0 = await page.locator("#canvasWrap").evaluate(el => el.getBoundingClientRect().top);
  await page.locator(".row[data-id=SH-20261216-001] input[type=checkbox]").check();
  const y1 = await page.locator("#canvasWrap").evaluate(el => el.getBoundingClientRect().top);
  await page.locator(".row[data-id=SH-20261216-002] input[type=checkbox]").check();
  await page.locator(".row[data-id=SH-20261216-003] input[type=checkbox]").check();
  const y3 = await page.locator("#canvasWrap").evaluate(el => el.getBoundingClientRect().top);
  metrics.deltaCanvasY = Math.max(Math.abs(y1 - y0), Math.abs(y3 - y0));
  assert.ok(metrics.deltaCanvasY <= 1, `Canvas jumped ${metrics.deltaCanvasY}px`);

  assert.equal(await page.locator("#mRoute").textContent(), "Mixed");
  assert.equal(await page.locator("#mStatus").textContent(), "Mixed");
  assert.equal(await page.locator("#mNotes").textContent(), "Mixed");

  const before = await page.evaluate(() => window.__shuttleApi.dump());
  await page.selectOption("#fStatus", "延誤");
  await page.click("#applyBtn");
  const after = await page.evaluate(() => window.__shuttleApi.dump());
  let clobbered = 0;
  for (let i = 0; i < 3; i++) {
    assert.equal(after[i].status, "延誤");
    for (const k of ["route_code", "departure_time", "vehicle_plate", "driver_name", "capacity_limit", "dispatch_notes"]) {
      if (after[i][k] !== before[i][k]) clobbered++;
    }
  }
  metrics.mixedClobberCount = clobbered;
  assert.equal(clobbered, 0);

  // S4 Atomic 1-step Undo / Redo
  await page.click("#undoBtn");
  assert.deepEqual(await page.evaluate(() => window.__shuttleApi.dump()), before);
  await page.click("#redoBtn");
  assert.deepEqual(await page.evaluate(() => window.__shuttleApi.dump()), after);
  metrics.atomicUndoRedo = true;

  // S6 Pure keyboard Highlight vs Select + CSV/JSON lossless round-trip
  await page.click("#clearSelBtn");
  await page.locator("#rowList").focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  assert.equal(await page.locator(".row[data-selected=true]").count(), 2);
  metrics.keyboardHighlightSelect = true;

  const roundTripOk = await page.evaluate(() => {
    const cur = window.__shuttleApi.dump();
    return JSON.stringify(cur) === JSON.stringify(window.__shuttleApi.parseCsv(window.__shuttleApi.toCsv()));
  });
  assert.equal(roundTripOk, true);
  metrics.csvRoundTripLossless = roundTripOk;

  const axe = await new AxeBuilder({ page }).analyze();
  metrics.axeViolations = axe.violations.length;
  assert.equal(axe.violations.length, 0, JSON.stringify(axe.violations));
  const audit = await page.evaluate(auditInterface, { minTextPx: 14 });
  metrics.desktopAuditIssues = audit.issues?.length ?? 0;
  await ctx.close();

  // S5 320x480 200% text enlargement (both modes)
  for (const mode of [{ name: "enlarge2", opt: 2 }, { name: "fixedRoot2", opt: { factor: 2, includeRoot: false } }]) {
    const mctx = await browser.newContext({ viewport: { width: 320, height: 480 } });
    const mp = await mctx.newPage();
    await mp.goto(url, { waitUntil: "networkidle" });
    await mp.evaluate(d => window.__shuttleApi.load(d), FIXTURE);
    await mp.locator(".row[data-id=SH-20261216-001] input[type=checkbox]").check();
    await mp.locator(".row[data-id=SH-20261216-002] input[type=checkbox]").check();
    await mp.locator("#fPlate").focus();
    await mp.evaluate(enlargeText, mode.opt);
    await mp.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const check = await mp.evaluate(() => {
      const f = document.querySelector("#fPlate").closest(".field").getBoundingClientRect();
      return { top: Math.round(f.top), bottom: Math.round(f.bottom), overflowX: document.documentElement.scrollWidth - window.innerWidth, undoVisible: !document.querySelector("#undoBtn").hidden };
    });
    metrics[`mobile320_${mode.name}`] = check;
    assert.ok(check.top >= 0 && check.bottom <= 480, `Focus clipped in ${mode.name}: ${JSON.stringify(check)}`);
    assert.ok(check.overflowX <= 0, `Horizontal overflow in ${mode.name}: ${check.overflowX}`);
    await mctx.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log("TRANSFER_SHUTTLE_PASS:", JSON.stringify(metrics, null, 2));
