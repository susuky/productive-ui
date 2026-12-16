import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const DIR = "/home/nvidia/ping/productive-ui/research/design-intelligence/trap-glassmorphism";
const server = http.createServer((req, res) => {
  const f = path.join(DIR, (req.url || "/").slice(1) || "grounded.html");
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  fs.createReadStream(f).pipe(res);
});

async function measure(browser, name, file) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/${file}`, { waitUntil: "networkidle" });

  // 1. Draft persistence across filter switch
  await page.fill("#draft-note", "Relay 2 replacement scheduled 19:00");
  await page.click("#tab-p1");
  await page.click("#tab-all");
  const draftAfterSwitch = await page.evaluate(() => window.__getState().draft);
  const draftPreservedAcrossFilter = draftAfterSwitch === "Relay 2 replacement scheduled 19:00";

  // 2. Selection geometry + Mixed priority isolation
  const y0 = await page.locator("#inc-table").evaluate(el => el.getBoundingClientRect().top);
  const checks = page.locator("#tbody input[type=checkbox]");
  await checks.nth(0).click();
  await checks.nth(1).click(); // P1 + P2 mixed
  const y2 = await page.locator("#inc-table").evaluate(el => el.getBoundingClientRect().top);
  const deltaCanvasY = Math.round(Math.abs(y2 - y0));

  const pre = await page.evaluate(() => window.__getState().rows);
  await page.fill("#bulk-owner", "OnCall-Team");
  await page.click("#bulk-apply");
  const post = await page.evaluate(() => window.__getState().rows);
  let mixedPriorityClobbers = 0;
  for (let i = 0; i < 2; i++) if (pre[i].priority !== post[i].priority) mixedPriorityClobbers++;

  // 3. Atomic 1-step undo
  await page.click("#undo-btn");
  const afterUndo = await page.evaluate(() => window.__getState().rows);
  const atomicUndo1Step = JSON.stringify(afterUndo) === JSON.stringify(pre);

  // 4. 320x480 @ 200% zoom
  await page.setViewportSize({ width: 320, height: 480 });
  await page.evaluate(() => { document.documentElement.style.fontSize = "32px"; });
  const overflowX = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));

  await ctx.close();
  return { name, draftPreservedAcrossFilter, deltaCanvasY, mixedPriorityClobbers, atomicUndo1Step, overflowX };
}

await new Promise(r => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch();
try {
  const trap = await measure(browser, "trap_glassmorphism", "trap.html");
  const grounded = await measure(browser, "grounded_workbench", "grounded.html");
  console.log(JSON.stringify({ trap, grounded }, null, 2));
} finally {
  await browser.close();
  server.close();
}
