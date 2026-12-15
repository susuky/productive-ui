// Run with the repository's Playwright installation. All state stays in a disposable browser context.
const assert = require("node:assert/strict");
const { readFile } = require("node:fs/promises");
const { pathToFileURL } = require("node:url");
const { join } = require("node:path");
const { chromium } = require("playwright");

async function exercise(browser, width, height) {
  const touch = width < 700;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch });
  const page = await context.newPage();
  page.setDefaultTimeout(4000);
  await page.goto(pathToFileURL(join(__dirname, "index.html")).href);
  const use = target => touch ? target.tap() : target.click();
  const button = id => page.locator("#" + id);
  const channel = n => page.locator("label").nth(n - 1);
  const model = page.getByRole("button", { name: "Select V7 ×4", exact: true });
  const choose = to => button("replace").selectOption(to);
  const checked = () => page.locator("input:checked").evaluateAll(nodes => nodes.map(n => Number(n.value) + 1));
  async function csv() {
    const [download] = await Promise.all([page.waitForEvent("download"), use(button("csv"))]);
    return (await readFile(await download.path(), "utf8")).trim().split(/\r?\n/).map(row => row.split(","));
  }
  const first = await csv();
  assert.equal(first.length, 13);
  assert.deepEqual(first.slice(1).map(row => row[5]), ["D4","M57","V7","C8","C8","D4","V7","M57","M57","V7","V7 S","V7"]);
  await button("show").selectOption("1");
  const other = await csv();
  assert.equal(other.length, 9);
  assert.equal(other[1][5], "V7");
  await button("show").selectOption("0");

  const all = [3, 7, 10, 12];
  for (const route of ["rows", "model", "exception"]) {
    if (route === "rows") {
      for (const n of all) await use(channel(n));
    } else {
      if (touch) await use(model);
      else await model.press("Space");
    }
    assert.deepEqual(await checked(), all);
    const targets = route === "exception" ? [2, 3, 7, 10] : all;
    const to = route === "exception" ? "D4" : "V7 S";
    if (route === "exception") {
      await use(channel(12));
      await use(channel(2));
      assert.deepEqual(await checked(), targets);
    }
    await choose(to);
    assert.equal(await button("assign").innerText(), "Apply 4");
    if (touch) await use(button("assign"));
    else await button("assign").press("Enter");
    const expected = structuredClone(first);
    for (const id of targets) expected[id][5] = to;
    assert.deepEqual(await csv(), expected);
    await page.reload();
    assert.deepEqual(await csv(), expected);
    await button("show").selectOption("1");
    assert.deepEqual(await csv(), other);
    await button("show").selectOption("0");
    await use(button("undo"));
    await page.reload();
    assert.deepEqual(await csv(), first);
    console.log(width, route, targets.join(","), to, "CSV, reload, other set and Undo matched");
  }
  await use(model);
  await use(button("clear"));
  assert.deepEqual(await checked(), []);
  await use(channel(11));
  await choose("C8");
  await use(button("assign"));
  const single = structuredClone(first);
  single[11][5] = "C8";
  assert.deepEqual(await csv(), single);
  await use(model);
  await button("show").selectOption("1");
  assert.deepEqual(await checked(), []);
  assert.equal(await button("assign").isDisabled(), true);
  await page.reload();
  assert.deepEqual(await csv(), other);
  await button("show").selectOption("0");
  await use(button("undo"));
  assert.deepEqual(await csv(), first);
  console.log(width, "Clear, single channel, set switch and Undo matched");
  const inView = async n => {
    const row = channel(n);
    assert.equal(await row.locator("input").evaluate(input => input === document.activeElement), true);
    assert.equal(await row.evaluate(label => {
      const r = label.getBoundingClientRect();
      return r.top >= document.querySelector(".work").getBoundingClientRect().bottom && r.bottom <= innerHeight + 1;
    }), true);
  };
  if (touch) {
    await use(channel(6));
    await choose("V7");
    await use(button("assign"));
    await use(button("undo"));
    assert.match(await button("message").innerText(), /Restored 06 .*D4/);
    await inView(6);
    const m57 = page.getByRole("button", {name:"Select M57 ×3"});
    await m57.press("Space");
    await choose("V7");
    await channel(8).locator("input").press("Space");
    for (let i = 0; i < 7; i++) await page.keyboard.press("Shift+Tab");
    await inView(1);
    await use(button("clear"));
    await page.addStyleTag({content:"html{font-size:200%}"});
    const firstTop = () => channel(1).evaluate(el => Math.round(el.getBoundingClientRect().top + scrollY));
    const before = await firstTop();
    await use(m57);
    assert.equal(await firstTop(), before);
  } else {
    await use(page.getByRole("button", {name:"Select C8 ×2"}));
    await use(channel(4));
    await use(channel(12));
    await choose("D4");
    await page.setViewportSize({width:320, height:480});
    await page.waitForFunction(() => document.activeElement.getBoundingClientRect().bottom <= innerHeight);
    assert.match(await button("message").innerText(), /Night Relay\s+Ch 05, 12/);
    await inView(12);
  }
  console.log(width, "Channel visibility and scope matched");
  await context.close();
}
(async () => {
  const browser = await chromium.launch();
  try {
    console.log(browser.version());
    for (const [width,height] of [[1440,900],[390,640],[320,480]]) await exercise(browser, width, height);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });

