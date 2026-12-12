// Serve docs as described in Frame Studio’s README, then run node <this-file> [app-url].
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const url = process.argv[2] || 'http://127.0.0.1:24440/studies/frame-studio/';
const phone = { viewport: {width:340, height:570}, isMobile:true, hasTouch:true, locale:'zh-TW' };
const asset = '**/assets/mountain.svg';
const browser = await chromium.launch({channel:'chrome'});

async function backup(page) {
  await page.locator('#data-open').click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#export-workspace').click()]);
  await page.keyboard.press('Escape');
  return readFile(await download.path());
}

try {
  const page = await browser.newPage(phone);
  let release;
  const hold = new Promise(resolve => { release = resolve; });
  await page.route(asset, async route => {
    const response = await route.fetch();
    await hold;
    await route.fulfill({response});
  }, {times:1});
  try {
    await Promise.all([page.waitForRequest(asset), page.goto(url, {waitUntil:'domcontentloaded'})]);
    for (const id of ['new-job','data-open','search']) assert(await page.locator('#'+id).isDisabled(), id);
    assert.equal(await page.locator('#empty-action, #job-form').count(), 0);
  } finally {
    release();
  }

  await page.locator('#new-job').tap();
  const order = {title:'松風', customer:'林', width:'35', height:'40'};
  for (const [id,value] of Object.entries(order)) await page.locator('#'+id).fill(value);
  await page.locator('#save-job').tap();
  await page.getByRole('button', {name:'已儲存', exact:true}).waitFor();
  await page.reload();
  await page.locator('#back-list').tap();
  const file = await backup(page);
  const {records,drafts} = JSON.parse(file);
  assert.deepEqual(records.map(r=>r.code), ['F-0101','F-0102','F-0103','F-0104','F-0105','F-0106','F-0107']);
  assert.equal(records[0].title, '山霧之間');
  for (const [id,value] of Object.entries(order)) assert.equal(records.at(-1)[id], value);
  assert.deepEqual(drafts, []);

  const restored = await browser.newPage(phone);
  await restored.route(asset, route => route.abort(), {times:1});
  await restored.goto(url);
  await restored.locator('#retry-start').waitFor();
  assert(await restored.locator('#new-job').isDisabled());
  await restored.locator('#retry-start').tap();
  await restored.locator('.record').first().waitFor();
  await restored.setViewportSize({width:1280,height:800});
  await restored.locator('#data-open').press('Enter');
  const [picker] = await Promise.all([restored.waitForEvent('filechooser'), restored.locator('#import-open').press('Enter')]);
  await picker.setFiles({name:'jobs.json', mimeType:'application/json', buffer:file});
  await restored.locator('#confirm-action').click();
  await restored.locator('#data-dialog').waitFor({state:'hidden'});
  await restored.waitForFunction(() => !!navigator.serviceWorker.controller);
  await restored.context().setOffline(true);
  await restored.reload();
  await restored.locator('.record').filter({hasText:'松風'}).press('Enter');
  assert.equal(await restored.locator('#width').inputValue(), '35');
  await restored.locator('#new-job').press('Enter');
  await restored.locator('#title').fill('雨後');
  await restored.getByText('未完成編輯 · 草稿已保留', {exact:true}).waitFor();
  await restored.reload();
  assert.equal(await restored.locator('#title').inputValue(), '雨後');
  const offline = JSON.parse(await backup(restored));
  assert.deepEqual(offline.records, records);
  assert.deepEqual(offline.drafts.map(r=>[r.code,r.title]), [['F-0108','雨後']]);
  console.log('Passed delayed first launch, unique F-0107, mobile retry, import, offline reload and F-0108 draft.');
} finally {
  await browser.close();
}
