import { tour,sample } from './browser.mjs';
import assert from 'node:assert/strict';
await tour(async ({page,click,test,paste,committed,shot,width})=>{
  await paste(sample);
  assert.equal(await committed(),sample);
  await click(test('export-button'));
  await click(page.getByText('[preview]',{exact:true}));
  await click(page.getByText('extended',{exact:false}).first());
  await click(page.getByText('basic'));
  await click(page.getByText('none',{exact:false}).first());
  await shot('original-wrap');
  console.log(await page.getByText('semicolon',{exact:false}).first().boundingBox());
  await click(page.getByText('hash'));
  await click(test('copy-to-clipboard'));
  const copied=await page.evaluate(()=>navigator.clipboard.readText());
  console.log('copied',copied);
  assert.equal(copied,await test('export-text').textContent());
  await click(test('export-button'));
  await click(page.getByTitle('Undo',{exact:true}));
  assert.equal(await committed(),'');
  await click(page.getByTitle('Redo',{exact:true}));
  assert.equal(await committed(),sample);
  console.log('recovered');
},[[320,480],[1440,900]],'input/inputs/asciiflow-original-site')
