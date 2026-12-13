import {run,upload,download,shot} from './run.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
await run(async open=>{
  const p=await open('input/app/index.html');
  await upload(p,'#openbutton','input/announcement.md');
  await p.waitForSelector('#out h1:text("North Quay release")');
  await shot(p,'original');
  await p.click('#browsersavebutton');await p.click('.sweet-alert .confirm');
  await p.locator('.CodeMirror pre').first().click();await p.keyboard.press('End');await p.keyboard.insertText(' Beta');await p.keyboard.press('Control+z');
  await p.click('#savebutton');assert.equal(await download(p,'#saveas-markdown','output/original.md'),await readFile('input/announcement.md','utf8'));
  await p.reload();console.log(await p.title());
  const m=await open('input/app/index.html',320,480,true);
  await upload(m,'#openbutton','input/announcement.md');await m.waitForSelector('#out h1:text("North Quay release")');await shot(m,'original-small');
})
