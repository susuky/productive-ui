import {run,fixture,key} from './lab.mjs';
import assert from 'node:assert/strict';
await run(async open=>{
  const p=await open(320,568,'input/app/index.html');
  const get=()=>p.evaluate(k=>JSON.parse(localStorage[k]),key);
  await p.locator('#file').setInputFiles('input/samples/evening.json');
  await p.waitForSelector('tr[data-selected=true]');
  assert.deepEqual(await get(),fixture);
  await p.screenshot({path:'output/before.png'});
  console.log(await p.evaluate(()=>({viewport:innerWidth,page:document.body.scrollWidth,editorTop:editor.getBoundingClientRect().top,actionX:document.querySelector('td button').getBoundingClientRect().x})));
  await p.selectOption('#session','all');await p.fill('#query','jordan');
  await p.getByRole('button',{name:/C109/}).tap();await p.locator('#checked').check();await p.fill('#notes','接班');await p.locator('#save').tap();
  assert.equal((await get()).undo.id,'p009');
  await p.reload();await p.locator('#undo').tap();assert.deepEqual((await get()).attendees,fixture.attendees);
  console.log('Original confirmed import, duplicate lookup, edit, save, reload and undo');
});
