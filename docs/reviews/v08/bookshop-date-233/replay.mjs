import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const evidence = path.join(root, "evidence/v08/bookshop-date-233");
const runName = process.argv[2] || "native";
const output = path.join(evidence, runName);
await mkdir(path.join(output, "screens"), { recursive: true });
const results = {
  runName,
  method: "Headless Chromium; native locator fill, check, uncheck, clicks and keyboard. IndexedDB and DOM evaluation are read-only.",
  locale: "zh-TW",
  defaultTimeZone: "Asia/Taipei",
  cases: [],
  pageErrors: []
};
const routes = [
  ["/before/refinement-18/", path.join(evidence, "source-before")],
  ["/after/refinement-18/", path.join(evidence, "source")],
  ["/before/refinement-3/", path.join(root, "docs/studies/plain-brief-bookshop/refinement-3")],
  ["/after/refinement-3/", path.join(root, "docs/studies/plain-brief-bookshop/refinement-3")]
];
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://127.0.0.1").pathname;
  const route = routes.find(([prefix]) => pathname.startsWith(prefix));
  if (!route) { res.writeHead(404); res.end(); return; }
  const name = pathname.slice(route[0].length) || "index.html";
  try {
    const body = await readFile(path.join(route[1], name));
    res.writeHead(200, { "Content-Type": types[path.extname(name)] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
let browser;
let currentCase = "";
const contexts = [];
const fixedSaturday = "2026-12-19T06:00:00Z";
const hours = "週二至週日 13:00–20:00；週一休息";

async function saveJSON(name, value) {
  await writeFile(path.join(output, name), JSON.stringify(value, null, 2) + "\n");
}
async function newPage(phase, time = fixedSaturday, timeZone = "Asia/Taipei") {
  const context = await browser.newContext({ locale: "zh-TW", timezoneId: timeZone, viewport: { width: 1280, height: 900 } });
  contexts.push(context);
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  page.on("pageerror", error => results.pageErrors.push({ phase, message: error.message }));
  await page.clock.setFixedTime(new Date(time));
  await page.goto(origin + "/" + phase + "/refinement-18/");
  await page.locator(".reserve-button").first().waitFor();
  return { context, page };
}
async function workspace(page) {
  return page.evaluate(() => new Promise((resolve, reject) => {
    const open = indexedDB.open("yebian-bookshop.v1", 1);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const read = db.transaction("workspace").objectStore("workspace").get("current");
      read.onsuccess = () => { resolve(read.result); db.close(); };
      read.onerror = () => { reject(read.error); db.close(); };
    };
  }));
}
async function draftsSettled(page) {
  await page.waitForFunction(() => document.querySelector("#draftState")?.dataset.label === "草稿已留在這台電腦");
}
async function closeDialog(page) {
  if (await page.locator("#modal").isVisible()) await page.locator("#modal .dialog-heading [data-action=close]").click();
}
async function prepareReservation(page, name, date) {
  await closeDialog(page);
  await page.locator("#navShelf").click();
  await page.locator(".reserve-button").first().click();
  await page.locator("#cartButton").click();
  await page.locator("#customerName").fill(name);
  await page.locator("#customerContact").fill("reader233@example.org");
  await page.locator("#reservationNotes").fill("\n保留原始換行與完整備註\nBookshop date 233 — " + name);
  await dateInput(page, "#pickupDate", date);
}
async function dateInput(page, selector, date) {
  await page.locator(selector).fill(date);
  await page.locator(selector).press("Tab");
  await draftsSettled(page);
}
async function dateState(page, selector = "#pickupDate") {
  return page.locator(selector).evaluate(el => ({
    value: el.value, min: el.min, valid: el.validity.valid, customError: el.validity.customError,
    rangeUnderflow: el.validity.rangeUnderflow, validationMessage: el.validationMessage,
    ariaInvalid: el.getAttribute("aria-invalid"), describedBy: el.getAttribute("aria-describedby"),
    submitDisabled: el.form.querySelector("button[type=submit]").disabled,
    feedback: el.form.querySelector("#dialogFeedback")?.textContent
  }));
}
async function submitReservation(page) {
  await page.locator("#reserveSubmit").click();
  await page.waitForFunction(() => document.querySelector("#dialogTitle")?.textContent === "預留成功");
  return page.locator("#modal").innerText();
}
async function screenshot(page, name, selector) {
  if (selector) await page.locator(selector).scrollIntoViewIfNeeded();
  const file = path.join(output, "screens", name + ".jpg");
  await page.screenshot({ path: file, quality: 85, type: "jpeg" });
  return path.relative(root, file);
}
async function openData(page) {
  await closeDialog(page);
  await page.locator("#navBooks").click();
  await page.getByRole("button", { name: "資料與移轉", exact: true }).click();
}
async function exportData(page, name) {
  await openData(page);
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "匯出全部資料", exact: true }).click();
  const download = await pending;
  const file = path.join(output, name);
  await download.saveAs(file);
  return { file, value: JSON.parse(await readFile(file, "utf8")) };
}
async function importData(page, file) {
  await openData(page);
  await page.locator("#backupFile").setInputFiles(file);
  await page.getByRole("button", { name: "匯入並取代", exact: true }).click();
  await page.waitForFunction(() => document.querySelector("#dialogFeedback")?.textContent.startsWith("資料已匯入"));
}
async function openRecord(page, name) {
  await closeDialog(page);
  await page.locator("#navDesk").click();
  await page.locator(".customer-button").filter({ hasText: name }).click();
}
async function recordEditor(page, name) {
  await openRecord(page, name);
  await page.getByRole("button", { name: "修改取書資料", exact: true }).click();
}
function checkBlocked(state, expectedDate, reason) {
  assert.equal(state.value, expectedDate, "The chosen date remains unchanged.");
  assert.equal(state.submitDisabled, true);
  assert.equal(state.customError, true);
  assert.equal(state.ariaInvalid, "true");
  assert.equal(state.describedBy, "dialogFeedback");
  assert.ok(state.feedback.includes(reason), state.feedback);
}
function checkAllowed(state, expectedDate) {
  assert.equal(state.value, expectedDate);
  assert.equal(state.submitDisabled, false);
  assert.equal(state.valid, true);
  assert.equal(state.customError, false);
  assert.equal(state.feedback, "");
}

try {
  browser = await chromium.launch({ executablePath: "/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome", headless: true, args: ["--disable-dev-shm-usage"] });

  currentCase = "Before: a native Monday reservation succeeds";
  const legacy = await newPage("before");
  await prepareReservation(legacy.page, "Legacy Monday 233", "2026-12-21");
  const beforeState = await dateState(legacy.page);
  assert.equal(beforeState.valid, true);
  const beforeReceipt = await submitReservation(legacy.page);
  assert.ok(beforeReceipt.includes("2026年12月21日週一"));
  assert.ok(beforeReceipt.includes(hours));
  const beforeScreen = await screenshot(legacy.page, "before-monday-receipt");
  const initialWorkspace = await workspace(legacy.page);
  await saveJSON("before-workspace.json", initialWorkspace);
  const legacyExport = await exportData(legacy.page, "legacy-export.json");
  assert.deepEqual(legacyExport.value.data.reservations, initialWorkspace.reservations);
  results.cases.push({ name: currentCase, state: beforeState, receipt: beforeReceipt, screen: beforeScreen });

  currentCase = "After: upgrade retains every saved reservation and its historical pickup snapshot";
  await legacy.page.goto(origin + "/after/refinement-18/");
  await legacy.page.locator(".reserve-button").first().waitFor();
  const upgradedWorkspace = await workspace(legacy.page);
  assert.deepEqual(upgradedWorkspace, initialWorkspace);
  await saveJSON("after-upgrade-workspace.json", upgradedWorkspace);
  results.cases.push({ name: currentCase, reservations: upgradedWorkspace.reservations.length, books: upgradedWorkspace.books.length, preserved: true });

  currentCase = "After: Monday is blocked, survives reopening, and accepts adjacent Sunday and Tuesday";
  await prepareReservation(legacy.page, "Sunday 233", "2026-12-21");
  const mondayState = await dateState(legacy.page);
  checkBlocked(mondayState, "2026-12-21", "週一休息");
  await legacy.page.locator("#pickupDate").press("Enter");
  assert.deepEqual((await workspace(legacy.page)).reservations, initialWorkspace.reservations);
  assert.equal((await workspace(legacy.page)).nextReservation, initialWorkspace.nextReservation);
  const mondayScreen = await screenshot(legacy.page, "after-monday-blocked-desktop", "#reserveSubmit");
  await legacy.page.reload();
  await legacy.page.locator("#cartButton").click();
  const reopenedMonday = await dateState(legacy.page);
  checkBlocked(reopenedMonday, "2026-12-21", "週一休息");
  await dateInput(legacy.page, "#pickupDate", "2026-12-20");
  checkAllowed(await dateState(legacy.page), "2026-12-20");
  const sundayReceipt = await submitReservation(legacy.page);
  assert.ok(sundayReceipt.includes("2026年12月20日週日"));
  await prepareReservation(legacy.page, "Tuesday 233", "2026-12-22");
  checkAllowed(await dateState(legacy.page), "2026-12-22");
  const tuesdayReceipt = await submitReservation(legacy.page);
  assert.ok(tuesdayReceipt.includes("2026年12月22日週二"));
  let saved = await workspace(legacy.page);
  assert.deepEqual(saved.reservations[0], initialWorkspace.reservations[0]);
  assert.equal(saved.reservations.length, 3);
  results.cases.push({ name: currentCase, mondayState, reopenedMonday, sundayReceipt, tuesdayReceipt, screen: mondayScreen });

  currentCase = "After: rescheduling rejects a new Monday; unchanged historical dates permit other edits";
  await recordEditor(legacy.page, "Tuesday 233");
  await dateInput(legacy.page, "#editDate", "2026-12-21");
  const editState = await dateState(legacy.page, "#editDate");
  checkBlocked(editState, "2026-12-21", "週一休息");
  await legacy.page.locator("#editDate").press("Enter");
  assert.equal((await workspace(legacy.page)).reservations.find(r => r.name === "Tuesday 233").pickupDate, "2026-12-22");
  await legacy.page.getByRole("button", { name: "取消修改", exact: true }).click();
  await legacy.page.clock.setFixedTime(new Date("2026-12-23T06:00:00Z"));
  await recordEditor(legacy.page, "Legacy Monday 233");
  checkAllowed(await dateState(legacy.page, "#editDate"), "2026-12-21");
  const amendedNotes = initialWorkspace.reservations[0].notes + "\n使用者明確修改備註。";
  await legacy.page.locator("#editNotes").fill(amendedNotes);
  await draftsSettled(legacy.page);
  await legacy.page.locator("#recordSave").click();
  await legacy.page.waitForFunction(() => document.querySelector("#dialogTitle")?.textContent === "預留資料");
  const amended = (await workspace(legacy.page)).reservations[0];
  assert.deepEqual(amended, { ...initialWorkspace.reservations[0], notes: amendedNotes, updatedAt: "2026-12-23T06:00:00.000Z" });
  results.cases.push({ name: currentCase, editState, amendedDate: amended.pickupDate, preservedPickup: amended.pickup });

  currentCase = "After: 19:59 accepts same-day pickup; an already-open form is blocked at 20:00";
  const closing = await newPage("after", "2026-12-22T11:59:00Z");
  await prepareReservation(closing.page, "Before close 233", "2026-12-22");
  const at1959 = await dateState(closing.page);
  checkAllowed(at1959, "2026-12-22");
  await submitReservation(closing.page);
  await prepareReservation(closing.page, "At close 233", "2026-12-22");
  await closing.page.clock.setFixedTime(new Date("2026-12-22T12:00:00Z"));
  await closing.page.locator("#reserveSubmit").click();
  const at2000 = await dateState(closing.page);
  checkBlocked(at2000, "2026-12-22", "取書時段已結束");
  assert.equal((await workspace(closing.page)).reservations.length, 1);
  results.cases.push({ name: currentCase, at1959, at2000 });

  currentCase = "Before/after: Taiwan midnight uses the shop date even with a UTC browser and zh-TW locale";
  const baselineBoundary = await newPage("before", "2026-12-20T16:00:00Z", "UTC");
  await prepareReservation(baselineBoundary.page, "Before boundary 233", "2026-12-21");
  const boundaryBefore = await dateState(baselineBoundary.page);
  assert.equal(boundaryBefore.min, "2026-12-20");
  const boundary = await newPage("after", "2026-12-20T15:59:00Z", "UTC");
  await prepareReservation(boundary.page, "Taiwan boundary 233", "2026-12-20");
  const at2359 = await dateState(boundary.page);
  assert.equal(at2359.min, "2026-12-20");
  checkBlocked(at2359, "2026-12-20", "取書時段已結束");
  await boundary.page.clock.setFixedTime(new Date("2026-12-20T16:00:00Z"));
  await boundary.page.reload();
  await boundary.page.locator("#cartButton").click();
  const at0000 = await dateState(boundary.page);
  assert.equal(at0000.min, "2026-12-21");
  checkBlocked(at0000, "2026-12-20", "今天或之後");
  await dateInput(boundary.page, "#pickupDate", "2026-12-21");
  checkBlocked(await dateState(boundary.page), "2026-12-21", "週一休息");
  await dateInput(boundary.page, "#pickupDate", "2026-12-22");
  checkAllowed(await dateState(boundary.page), "2026-12-22");
  results.cases.push({ name: currentCase, instantBefore: "2026-12-20T15:59:00Z", instantAfter: "2026-12-20T16:00:00Z", browserTimeZone: "UTC", boundaryBefore, at2359, at0000 });

  currentCase = "After: native owner changes update the schedule, visible hours and available dates together";
  const owner = await newPage("after");
  await importData(owner.page, legacyExport.file);
  assert.deepEqual((await workspace(owner.page)).reservations, initialWorkspace.reservations);
  await owner.page.getByRole("button", { name: "店家設定", exact: true }).click();
  await owner.page.getByRole("checkbox", { name: "週一", exact: true }).check();
  await owner.page.getByRole("checkbox", { name: "週二", exact: true }).uncheck();
  await owner.page.locator("#shopOpensAt").fill("14:00");
  await owner.page.locator("#shopClosesAt").fill("18:30");
  await owner.page.getByRole("button", { name: "儲存設定", exact: true }).click();
  await owner.page.waitForFunction(() => document.querySelector("#dialogFeedback")?.textContent === "店家設定已儲存");
  await owner.page.reload();
  await openData(owner.page);
  await owner.page.getByRole("button", { name: "店家設定", exact: true }).click();
  assert.equal(await owner.page.getByRole("checkbox", { name: "週一", exact: true }).isChecked(), true);
  assert.equal(await owner.page.getByRole("checkbox", { name: "週二", exact: true }).isChecked(), false);
  assert.equal(await owner.page.locator("#shopOpensAt").inputValue(), "14:00");
  assert.equal(await owner.page.locator("#shopClosesAt").inputValue(), "18:30");
  const ownerDesktop = await screenshot(owner.page, "owner-schedule-desktop");
  await owner.page.setViewportSize({ width: 390, height: 844 });
  const ownerPhone = await screenshot(owner.page, "owner-schedule-phone");
  const bounds = await owner.page.locator(".pickup-schedule").evaluate(el => {
    const box = el.getBoundingClientRect();
    return { left: box.left, right: box.right, width: innerWidth, horizontalOverflow: document.documentElement.scrollWidth > innerWidth };
  });
  assert.ok(bounds.left >= 0 && bounds.right <= bounds.width);
  assert.equal(bounds.horizontalOverflow, false);
  await owner.page.setViewportSize({ width: 320, height: 844 });
  const ownerNarrow = await screenshot(owner.page, "owner-schedule-narrow");
  const narrowBounds = await owner.page.locator(".pickup-schedule").evaluate(el => {
    const box = el.getBoundingClientRect();
    return { left: box.left, right: box.right, width: innerWidth, horizontalOverflow: document.documentElement.scrollWidth > innerWidth };
  });
  assert.ok(narrowBounds.left >= 0 && narrowBounds.right <= narrowBounds.width);
  assert.equal(narrowBounds.horizontalOverflow, false);
  await owner.page.setViewportSize({ width: 1280, height: 900 });
  await prepareReservation(owner.page, "Owner Monday 233", "2026-12-21");
  checkAllowed(await dateState(owner.page), "2026-12-21");
  const ownerReceipt = await submitReservation(owner.page);
  const ownerHours = "週三至週一 14:00–18:30；週二休息";
  assert.ok(ownerReceipt.includes(ownerHours));
  assert.ok((await owner.page.locator("#shop-location").innerText()).includes(ownerHours));
  assert.deepEqual((await workspace(owner.page)).reservations[0], initialWorkspace.reservations[0]);
  await recordEditor(owner.page, "Legacy Monday 233");
  await dateInput(owner.page, "#editDate", "2026-12-28");
  checkAllowed(await dateState(owner.page, "#editDate"), "2026-12-28");
  await owner.page.locator("#recordSave").click();
  await owner.page.waitForFunction(() => document.querySelector("#dialogTitle")?.textContent === "預留資料");
  const rescheduledWorkspace = await workspace(owner.page);
  const rescheduled = rescheduledWorkspace.reservations[0];
  assert.deepEqual(rescheduled, { ...initialWorkspace.reservations[0], pickupDate: "2026-12-28", pickup: rescheduledWorkspace.shop });
  assert.ok((await owner.page.locator("#modal").innerText()).includes(ownerHours));
  await prepareReservation(owner.page, "Owner Tuesday 233", "2026-12-22");
  const ownerTuesday = await dateState(owner.page);
  checkBlocked(ownerTuesday, "2026-12-22", "週二休息");
  await owner.page.setViewportSize({ width: 390, height: 844 });
  const blockedPhone = await screenshot(owner.page, "owner-tuesday-blocked-phone", "#reserveSubmit");
  await owner.page.setViewportSize({ width: 1280, height: 900 });
  await owner.page.clock.setFixedTime(new Date("2026-12-21T10:29:00Z"));
  await dateInput(owner.page, "#pickupDate", "2026-12-21");
  checkAllowed(await dateState(owner.page), "2026-12-21");
  await owner.page.clock.setFixedTime(new Date("2026-12-21T10:30:00Z"));
  await owner.page.locator("#reserveSubmit").click();
  const ownerCutoff = await dateState(owner.page);
  checkBlocked(ownerCutoff, "2026-12-21", "取書時段已結束");
  results.cases.push({ name: currentCase, ownerHours, ownerReceipt, rescheduled, ownerTuesday, ownerCutoff, bounds, narrowBounds, screens: [ownerDesktop, ownerPhone, ownerNarrow, blockedPhone] });

  currentCase = "After: native full export/import and same-browser offline reload retain schedule, reservations and the chosen draft";
  const ownerExport = await exportData(owner.page, "owner-export.json");
  const restored = await newPage("after", "2026-12-21T10:30:00Z");
  await importData(restored.page, ownerExport.file);
  assert.deepEqual(await workspace(restored.page), ownerExport.value.data);
  await restored.page.reload();
  await restored.page.locator("#cartButton").click();
  const restoredState = await dateState(restored.page);
  checkBlocked(restoredState, "2026-12-21", "取書時段已結束");
  await restored.page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await restored.context.setOffline(true);
  await restored.page.reload();
  await restored.page.locator("#cartButton").click();
  const offlineState = await dateState(restored.page);
  checkBlocked(offlineState, "2026-12-21", "取書時段已結束");
  assert.deepEqual(await workspace(restored.page), ownerExport.value.data);
  const restoredExport = await exportData(restored.page, "restored-export.json");
  assert.deepEqual(restoredExport.value.data, ownerExport.value.data);
  results.cases.push({ name: currentCase, reservations: ownerExport.value.data.reservations.length, books: ownerExport.value.data.books.length, schedule: ownerExport.value.data.shop.pickupSchedule, restoredState, offlineState });

  currentCase = "After: ordinary224 complete native input round-trips through UI without data changes";
  const inputManifest = JSON.parse(await readFile(path.join(root, "docs/reviews/v08/ordinary-cold-224/operational-inputs.json"), "utf8"));
  const suppliedPath = inputManifest.nativeInputs.bookshop;
  const supplied = JSON.parse(await readFile(suppliedPath, "utf8"));
  const fullInput = await newPage("after");
  await importData(fullInput.page, suppliedPath);
  const fullExport = await exportData(fullInput.page, "ordinary224-full-export.json");
  const { exportedAt: suppliedExportTime, ...suppliedValues } = supplied;
  const { exportedAt: actualExportTime, ...actualValues } = fullExport.value;
  assert.deepEqual(actualValues, suppliedValues);
  const coverMedia = [
    ...supplied.data.books.map(book => book.coverMedia),
    ...supplied.data.reservations.flatMap(record => record.items.map(item => item.coverMedia)),
    supplied.data.bookDraft?.coverMedia
  ].filter(Boolean);
  results.cases.push({
    name: currentCase,
    source: suppliedPath,
    books: supplied.data.books.length,
    reservations: supplied.data.reservations.length,
    coverMedia: coverMedia.map(media => ({ name: media.name, type: media.type, size: media.size, width: media.width, height: media.height, dataURLLength: media.dataURL?.length, metadataKeys: Object.keys(media) })),
    allValuesEqual: true,
    allowedTimestampChange: { before: suppliedExportTime, after: actualExportTime }
  });

  assert.deepEqual(results.pageErrors, []);
  results.status = "passed";
} catch (error) {
  results.status = "failed";
  results.failure = { case: currentCase, message: error.message, stack: error.stack };
  process.exitCode = 1;
} finally {
  const cleanup = { ownedContexts: contexts.length, closedContexts: 0, browserClosed: false, serverClosed: false };
  for (const context of contexts) {
    try { await context.close(); cleanup.closedContexts++; } catch (error) { cleanup.contextError = error.message; }
  }
  if (browser) { await browser.close(); cleanup.browserClosed = !browser.isConnected(); }
  await new Promise(resolve => server.close(resolve));
  cleanup.serverClosed = !server.listening;
  await saveJSON("cleanup.json", cleanup);
  await saveJSON("results.json", results);
  console.log(JSON.stringify({ status: results.status, cases: results.cases.length, failure: results.failure, cleanup, results: path.relative(root, path.join(output, "results.json")) }, null, 2));
}
