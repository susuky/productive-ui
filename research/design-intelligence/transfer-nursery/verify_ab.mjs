import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const DIR = path.resolve("/home/nvidia/ping/productive-ui/research/design-intelligence/transfer-nursery");
const OUT = path.resolve("/home/nvidia/ping/productive-ui/.artifacts/design-intelligence/nursery-ab");
fs.mkdirSync(OUT, { recursive: true });

const server = http.createServer((req, res) => {
  const clean = (req.url || "/").split("?")[0].replace(/^\/+/, "");
  const filePath = path.join(DIR, clean || "treatment.html");
  if (!fs.existsSync(filePath)) { res.writeHead(404); res.end("Not found"); return; }
  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": ext === ".js" ? "application/javascript; charset=utf-8" : "text/html; charset=utf-8" });
  fs.createReadStream(filePath).pipe(res);
});

async function runVariant(browser, variantName, fileName) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const baseUrl = `http://127.0.0.1:${server.address().port}/${fileName}`;
  await page.goto(baseUrl, { waitUntil: "networkidle" });

  // S1 -> S2
  await page.click("#inject-edge");
  const y0 = await page.locator("#batch-table").evaluate(el => el.getBoundingClientRect().top);

  // Select 3 heterogeneous rows (NB-01, NB-02 with null germ & newline notes, NB-03)
  const checks = page.locator("#tbody input[type=checkbox]");
  await checks.nth(0).click();
  const y1 = await page.locator("#batch-table").evaluate(el => el.getBoundingClientRect().top);
  await checks.nth(1).click();
  await checks.nth(2).click();
  const y3 = await page.locator("#batch-table").evaluate(el => el.getBoundingClientRect().top);
  const deltaCanvasY = Math.max(Math.abs(y1 - y0), Math.abs(y3 - y0));

  await page.screenshot({ path: path.join(OUT, `${variantName}-1440-selected.png`) });

  // S3: Edit ONLY greenhouse_zone = "Z-Quarantine"
  const preState = await page.evaluate(() => window.__getState());
  const zoneSel = variantName === "control" ? "#edit-zone" : "#f-zone";
  const applySel = variantName === "control" ? "#apply-batch" : "#apply-btn";
  await page.fill(zoneSel, "Z-Quarantine");
  await page.click(applySel);
  const postState = await page.evaluate(() => window.__getState());

  // Count unintended clobbers on untouched fields (germination_rate, irrigation_recipe, pathology_notes)
  let mixedClobberCount = 0;
  for (let i = 0; i < 3; i++) {
    const before = preState.rows[i];
    const after = postState.rows[i];
    if (before.germination_rate !== after.germination_rate) mixedClobberCount++;
    if (before.irrigation_recipe !== after.irrigation_recipe) mixedClobberCount++;
    if (before.pathology_notes !== after.pathology_notes) mixedClobberCount++;
  }

  // S4: Single-step Undo
  await page.click("#undo-btn");
  const afterUndo = await page.evaluate(() => window.__getState());
  const atomicUndo1Step = JSON.stringify(afterUndo.rows) === JSON.stringify(preState.rows);

  // Redo check
  let redoWorks = false;
  if (await page.locator("#redo-btn").count()) {
    await page.click("#redo-btn");
    const afterRedo = await page.evaluate(() => window.__getState());
    redoWorks = JSON.stringify(afterRedo.rows) === JSON.stringify(postState.rows);
    await page.click("#undo-btn");
  }

  // S6a: Keyboard Highlight vs Select (Treatment has tr[tabindex=0])
  let keyboardHighlightSelect = false;
  if ((await page.locator("#tbody tr[tabindex=\"0\"]").count()) > 0) {
    await page.locator("#tbody tr").nth(0).focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("x");
    const kbState = await page.evaluate(() => window.__getState());
    keyboardHighlightSelect = kbState.highlightedIdx === 1 && !kbState.selected.includes("NB-02");
  }

  // S6b: CSV round-trip
  await page.click("#export-csv");
  const csvRoundTripLossless = await page.evaluate(() => {
    const csv = window.__lastCsv || "";
    if (!window.__parseCsv) return false;
    const parsed = window.__parseCsv(csv);
    return parsed.length === 7 && parsed[2][7] === "Line 1\nLine 2, check humidity" && parsed[2][5] === "";
  });

  // S5: 320x480 + 200% font enlargement
  await page.setViewportSize({ width: 320, height: 480 });
  await page.evaluate(() => { document.documentElement.style.fontSize = "32px"; });
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(OUT, `${variantName}-320-200pct.png`) });
  const mobile = await page.evaluate(() => {
    const undo = document.getElementById("undo-btn").getBoundingClientRect();
    return {
      overflowX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      undoVisible: undo.width > 0 && undo.height > 0 && undo.left >= 0 && undo.right <= window.innerWidth
    };
  });

  await context.close();
  return { variantName, deltaCanvasY, mixedClobberCount, atomicUndo1Step, redoWorks, keyboardHighlightSelect, csvRoundTripLossless, mobile };
}

await new Promise(r => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch();
try {
  const control = await runVariant(browser, "control", "control.html");
  const treatment = await runVariant(browser, "treatment", "treatment.html");
  const report = { control, treatment };
  fs.writeFileSync(path.join(OUT, "results.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
  server.close();
}
