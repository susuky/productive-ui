/**
 * Actual browser replay for the live-selection study.
 * Uses the existing docs server on :5840 and an isolated browser context.
 *
 * The browser pauses after acceptance. Send "writeback" on stdin after reviewing
 * evidence/.../live-selection/accepted.json and the fixed source mapping.
 * That command performs an ordinary Node file edit of this demo's app/style.css.
 * It is deliberately a fixture-specific editor step, not a browser writer or
 * general source/AST mapping service.
 */
import { chromium } from "playwright";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import assert from "node:assert/strict";
import { selectDesign } from "../../../skills/productive-ui/scripts/select-design.mjs";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const study = fileURLToPath(new URL("./", import.meta.url));
const evidence = path.join(root, "evidence/v08/capabilities-17/live-selection");
const sourcePath = path.join(study, "app/style.css");
const startedAt = new Date().toISOString();
const events = [];
const log = (name, data = {}) => events.push({ at: new Date().toISOString(), name, ...data });
const json = async (name, data) => writeFile(path.join(evidence, name), JSON.stringify(data, null, 2) + "\n");
const variants = [
  {
    id: "list-editor", label: "List + editor",
    css: `$target { grid-template-columns: minmax(260px, .8fr) minmax(0, 1.7fr); gap: 32px; }
$target .records { grid-column: 1; grid-row: 1; }
$target .record-list { grid-template-columns: 1fr; }
$target .record { min-height: 110px; }
$target .editor { grid-column: 2; grid-row: 1; border-top: 0; border-left: 1px solid #dce2e9; padding-top: 0; padding-left: 28px; }
$target .fields { grid-template-columns: 1fr 1fr; }
$target .title-field { grid-column: 1 / -1; }
$target textarea { min-height: 350px; }
@media (max-width: 850px) {
  $target { grid-template-columns: 1fr; }
  $target .records { grid-column: auto; grid-row: 1; }
  $target .editor { grid-column: auto; grid-row: 2; border-left: 0; border-top: 1px solid #dce2e9; padding-left: 0; padding-top: 24px; }
  $target textarea { min-height: 300px; }
}`
  },
  {
    id: "focus-first", label: "Focus first",
    css: `$target { grid-template-columns: minmax(0, 1.65fr) minmax(270px, .8fr); gap: 32px; }
$target .editor { grid-column: 1; grid-row: 1; border-top: 0; padding-top: 0; }
$target .records { grid-column: 2; grid-row: 1; border-left: 1px solid #dce2e9; padding-left: 28px; }
$target .record-list { grid-template-columns: 1fr; }
$target .record { min-height: 98px; }
$target .fields { grid-template-columns: 1fr 1fr; }
$target .title-field { grid-column: 1 / -1; }
$target textarea { min-height: 350px; }
@media (max-width: 850px) {
  $target { grid-template-columns: 1fr; }
  $target .editor { grid-column: auto; grid-row: 1; }
  $target .records { grid-column: auto; grid-row: 2; border-left: 0; border-top: 1px solid #dce2e9; padding-left: 0; padding-top: 24px; }
  $target textarea { min-height: 300px; }
}`
  }
];
const savedNote = `Edition 07 — Saturday packing handoff

Keep twelve signed copies together for the neighbourhood workshop. The first sheet in each pack is the large-print instruction page; place the tracing sheet behind it so the pale graphite does not transfer to the cover.

Nora checked the copper ink at 09:20. There is a small registration shift on copies 18 and 19. Keep those two in the studio sample box and use copies 31 and 32 for the public packs. Do not trim the deckled lower edge.

For collection, ask the workshop host to count the packs before signing the blue sheet. Sam can collect after the kiln is cool, around 15:30. Leave the folded packing diagram with the spare ribbon and write the final count in the notebook by the north door.

If the weather is wet, use the waxed envelopes stored on the second shelf. The original paper bands stay inside each envelope for the participant to reuse.`;
const draftNote = savedNote + "\n\nMorning update — bring two extra large-print copies for the 14:00 group; the host confirmed this by phone. Leave this as a draft until the print count is checked.";
const title = "Edition 07 — signed workshop packs and accessible instruction sheets";
const snapshot = async page => page.evaluate(() => {
  const rect = selector => {
    const b = document.querySelector(selector).getBoundingClientRect();
    return { x: b.x, y: b.y, width: b.width, height: b.height };
  };
  return {
    values: Object.fromEntries(new FormData(document.querySelector("#handoff-form"))),
    records: [...document.querySelectorAll(".record-title")].map(e => e.textContent),
    stored: JSON.parse(localStorage.getItem("productive-ui-live-selection-17")),
    workspace: rect("#workspace"), recordsBox: rect(".records"), editorBox: rect(".editor"),
    noteBox: rect("textarea"), documentWidth: document.documentElement.scrollWidth,
    viewport: { width: innerWidth, height: innerHeight }
  };
});
const selectWorkspace = async page => {
  await page.evaluate(() => scrollTo(0, 0));
  const box = await page.locator("#workspace").boundingBox();
  await page.mouse.move(box.x + 8, box.y + 8);
  await page.mouse.click(box.x + 8, box.y + 8);
  const state = await page.evaluate(() => window.__puiDesign.getState());
  assert.equal(state.selection.selector, "#workspace");
  return state;
};
const overlayControls = async page => page.evaluate(() => {
  const root = document.querySelector("[data-pui-design-overlay]").shadowRoot;
  return [...root.querySelectorAll("button")].map(button => {
    const b = button.getBoundingClientRect();
    const x = Math.max(0, b.left), y = Math.max(0, b.top);
    const right = Math.min(innerWidth, b.right), bottom = Math.min(innerHeight, b.bottom);
    const hit = right > x && bottom > y ? root.elementFromPoint((x + right) / 2, (y + bottom) / 2) : null;
    return { label: button.textContent, disabled: button.disabled,
      rect: { x: b.x, y: b.y, width: b.width, height: b.height },
      visibleWidth: Math.max(0, right - x), visibleHeight: Math.max(0, bottom - y),
      centerReachable: hit === button || button.contains(hit) };
  });
});

await mkdir(evidence, { recursive: true });
let browser, context, page;
try {
  const originalSource = await readFile(sourcePath, "utf8");
  assert(!originalSource.includes("Accepted live selection"), "Restore baseline/style.css to app/style.css before replaying.");
  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  context = await browser.newContext({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
  page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(String(error)));
  await page.goto("http://127.0.0.1:5840/studies/live-selection/app/");
  await page.locator('input[name="title"]').fill(title);
  await page.locator('textarea[name="notes"]').fill(savedNote);
  await page.getByRole("button", { name: "Save handoff", exact: true }).click();
  await page.reload();
  assert.equal(await page.locator('textarea[name="notes"]').inputValue(), savedNote);
  await page.locator('textarea[name="notes"]').fill(draftNote);
  await page.getByRole("searchbox", { name: "Search handoffs" }).fill("kiln");
  assert.equal(await page.locator(".record").count(), 1);
  await page.getByRole("searchbox", { name: "Search handoffs" }).fill("");
  assert.equal(await page.locator(".record").count(), 3);
  await page.evaluate(() => scrollTo(0, 0));
  const before = await snapshot(page);
  await json("before.json", before);
  await page.screenshot({ path: path.join(evidence, "01-original.png"), fullPage: true });
  log("saved, reloaded, corrected draft, searched and returned", { savedNoteLength: savedNote.length, draftNoteLength: draftNote.length });
  await page.evaluate(selectDesign, { variants });
  const selected = await selectWorkspace(page);
  await json("selection.json", selected.selection);
  await page.screenshot({ path: path.join(evidence, "02-visible-selection.png"), fullPage: true });
  log("selected actual workspace by pointer", { selection: selected.selection });
  await page.getByRole("button", { name: "List + editor", exact: true }).click();
  const listEditor = await snapshot(page);
  assert(listEditor.recordsBox.x < listEditor.editorBox.x);
  assert.equal(listEditor.values.notes, draftNote);
  await page.screenshot({ path: path.join(evidence, "03-list-editor.png"), fullPage: true });
  log("previewed list-editor", { geometry: { records: listEditor.recordsBox, editor: listEditor.editorBox } });
  await page.getByRole("button", { name: "Original", exact: true }).click();
  const returned = await snapshot(page);
  assert.deepEqual(returned.editorBox, before.editorBox);
  assert.deepEqual(returned.values, before.values);
  log("returned to original without losing input");
  const unknown = await page.evaluate(() => {
    try { window.__puiDesign.preview("missing"); return "unexpected success"; }
    catch (error) { return error.message; }
  });
  assert.equal(unknown, "Unknown variant: missing");
  log("invalid variant rejected", { actualError: unknown });
  await page.getByRole("button", { name: "Focus first", exact: true }).click();
  const focusFirst = await snapshot(page);
  assert(focusFirst.editorBox.x < focusFirst.recordsBox.x);
  assert(focusFirst.noteBox.width > listEditor.noteBox.width);
  assert.deepEqual(focusFirst.values, before.values);
  assert.deepEqual(focusFirst.stored, before.stored);
  await page.screenshot({ path: path.join(evidence, "04-focus-first.png"), fullPage: true });
  await page.getByRole("button", { name: "Accept", exact: true }).click();
  const accepted = await page.evaluate(() => window.__puiDesign.getState().decision);
  assert.equal(accepted.variant.id, "focus-first");
  await json("accepted.json", accepted);
  const css = accepted.variant.css.replaceAll("$target", accepted.selection.selector);
  await writeFile(path.join(evidence, "accepted.css"), css + "\n");
  await json("variants.json", { variants, listEditor, focusFirst });
  log("accepted focus-first through visible button", { acceptedAt: accepted.at });
  console.log(JSON.stringify({ stage: "awaiting-source-writeback", selector: accepted.selection.selector,
    variant: accepted.variant.id, source: sourcePath,
    decision: path.join(evidence, "accepted.json"), command: "Send writeback on stdin after reviewing the known source mapping." }));
  const command = await new Promise(resolve => process.stdin.once("data", data => resolve(data.toString().trim())));
  process.stdin.pause();
  assert.equal(command, "writeback");
  assert.equal(accepted.selection.selector, "#workspace");
  // The agent has inspected this app's HTML and CSS. This is its explicit,
  // fixed-path file edit; selectDesign() has no source path or filesystem access.
  await writeFile(sourcePath, originalSource + "\n/* Accepted live selection: focus-first; source selector #workspace. */\n" + css + "\n");
  log("agent editor wrote accepted CSS to actual source", { path: path.relative(root, sourcePath),
    mapping: "Agent inspected #workspace in app/index.html and app/style.css; fixed-path file edit, no AST mapping." });
  const disposed = await page.evaluate(() => window.__puiDesign.dispose());
  assert.equal(disposed.decision.variant.id, "focus-first");
  assert.equal(await page.locator("[data-pui-design-overlay]").count(), 0);
  assert.equal(await page.locator("[data-pui-design-preview]").count(), 0);
  assert.equal(await page.locator("[data-pui-design-selected]").count(), 0);
  // A browser hard reload fetches the edited stylesheet from this static server.
  const devtools = await context.newCDPSession(page);
  await devtools.send("Network.enable");
  await devtools.send("Network.setCacheDisabled", { cacheDisabled: true });
  await page.reload();
  await devtools.send("Network.setCacheDisabled", { cacheDisabled: false });
  await devtools.detach();
  log("hard reload fetched edited CSS; normal cache behavior restored");
  const after = await snapshot(page);
  assert.deepEqual(after.values, before.values);
  assert.deepEqual(after.stored, before.stored);
  assert.deepEqual(after.records, before.records);
  assert.equal(after.editorBox.x, focusFirst.editorBox.x);
  assert.equal(after.editorBox.width, focusFirst.editorBox.width);
  assert.equal(after.recordsBox.x, focusFirst.recordsBox.x);
  await json("after-reload.json", after);
  await page.screenshot({ path: path.join(evidence, "05-source-after-reload.png"), fullPage: true });
  log("disposed overlay and reloaded real source", { allInputsAndRecordsRetained: true, temporaryNodesRemaining: 0 });
  // The accepted CSS still supports the ordinary task after persistence.
  await page.getByRole("searchbox", { name: "Search handoffs" }).fill("kiln");
  await page.locator('[data-record-id="kiln-labels"]').click();
  assert.equal(await page.locator('input[name="owner"]').inputValue(), "Sam Vale");
  await page.getByRole("searchbox", { name: "Search handoffs" }).fill("");
  await page.locator('[data-record-id="edition-07"]').click();
  assert.equal(await page.locator('textarea[name="notes"]').inputValue(), draftNote);
  await page.getByRole("button", { name: "Save handoff", exact: true }).click();
  await page.reload();
  assert.equal(await page.locator('textarea[name="notes"]').inputValue(), draftNote);
  log("used accepted layout to search, switch, return, save draft and reload");
  // Real 320 × 480 overlay: actual open controls, clipped dimensions and hit tests.
  await page.setViewportSize({ width: 320, height: 480 });
  await page.evaluate(() => scrollTo(0, 0));
  await page.screenshot({ path: path.join(evidence, "06-phone-final.png"), fullPage: true });
  await page.evaluate(selectDesign, { variants });
  await selectWorkspace(page);
  await page.getByRole("button", { name: "List + editor", exact: true }).click();
  const phonePreview = await snapshot(page);
  assert(phonePreview.recordsBox.y < phonePreview.editorBox.y, "Preview must override the accepted source CSS.");
  const controls = await overlayControls(page);
  assert(controls.every(control => control.visibleWidth === control.rect.width && control.visibleHeight === control.rect.height && control.centerReachable));
  await json("phone-controls.json", controls);
  await page.screenshot({ path: path.join(evidence, "07-phone-open-picker.png") });
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  assert.equal(await page.locator("[data-pui-design-overlay]").count(), 0);
  assert.equal(await page.locator('textarea[name="notes"]').inputValue(), draftNote);
  assert.equal(await page.locator("[data-pui-design-selected]").count(), 0);
  const phoneRestored = await snapshot(page);
  assert(phoneRestored.editorBox.y < phoneRestored.recordsBox.y);
  log("phone controls reached, actual row order changed, and preview cancelled", {
    width: 320, height: 480, controls: controls.length,
    preview: { records: phonePreview.recordsBox, editor: phonePreview.editorBox },
    restored: { records: phoneRestored.recordsBox, editor: phoneRestored.editorBox }
  });
  // Keyboard selection and Escape leave the form value intact.
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.evaluate(() => scrollTo(0, 0));
  await page.evaluate(selectDesign, { variants });
  await page.locator('input[name="owner"]').focus();
  await page.keyboard.press("Enter");
  const keyboardSelection = await page.evaluate(() => window.__puiDesign.getState().selection);
  assert.equal(keyboardSelection.name, "owner");
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("[data-pui-design-overlay]").count(), 0);
  assert.equal(await page.locator('input[name="owner"]').inputValue(), "Nora Lin");
  log("keyboard selected input and Escape cleaned up", { selection: keyboardSelection });
  assert.equal(errors.length, 0);
  await json("operation-log.json", { startedAt, finishedAt: new Date().toISOString(), events,
    allPassed: true, browser: browser.version(), node: process.version, pageErrors: errors,
    scope: "Fresh private context; this original study app only.",
    writeback: "Agent-approved fixed file edit after visible acceptance; helper performs no file writes." });
  console.log(JSON.stringify({ allPassed: true, events: events.length, browser: browser.version(),
    retained: { savedRecords: 3, draftCharacters: draftNote.length }, source: sourcePath,
    finishedAt: new Date().toISOString() }));
} catch (error) {
  if (page) await page.screenshot({ path: path.join(evidence, "failed-replay.png"), fullPage: true }).catch(() => {});
  await json("failed-run.json", { startedAt, failedAt: new Date().toISOString(), events,
    error: String(error), stack: error.stack });
  throw error;
} finally {
  await context?.close();
  await browser?.close();
}
