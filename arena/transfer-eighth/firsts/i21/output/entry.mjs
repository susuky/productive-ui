import run from './browser.mjs'
import assert from 'node:assert/strict'
import {AxeBuilder} from '@axe-core/playwright'
import {auditInterface} from '../guide/scripts/audit-interface.mjs'
await run(async(create,url)=>{
 for(const w of [320,390,1440]){
  let p=await create(w);
  const hit=async s=>w===1440?p.locator(s).click():p.locator(s).tap();
  const ready=()=>p.waitForSelector('#save-state:not(:empty)');
  await p.goto(url);await ready();await p.waitForTimeout(160);
  await p.screenshot({path:'output/cold-'+w+'.png'});
  console.log(w,'entry', (await new AxeBuilder({page:p}).analyze()).violations.map(x=>[x.id,x.nodes.map(n=>n.target.join(' ')).join(' ')]),(await p.evaluate(auditInterface)).findings);
  await hit('[href="#fixtures/workshop.sqlite"]');
  await p.waitForSelector('#result table');
  assert.equal(await p.locator('#db-name').innerText(),'workshop.sqlite');
  await hit('#editor');await p.keyboard.press('Control+a');await p.keyboard.insertText("SELECT name FROM people WHERE person_id IN (2,5)");
  await hit(w===1440?'#create':'#phone-create');await p.keyboard.insertText('Check two Alex records');await hit('#submit-name');
  if(w!==1440)await hit('#workspace');
  const waiter=p.waitForEvent('filechooser');
  await hit('#toolbar button:first-child');await (await waiter).setFiles('site/fixtures/workshop.sql');
  await p.locator('#db-name').filter({hasText:/workshop\.sql$/}).waitFor();
  console.log(w,'database switched, draft retained',await p.evaluate(()=>[app.ui.name.value,app.ui.editor.value,app.ui.result.innerText]));
  assert.equal(await p.evaluate(()=>app.ui.editor.value),"SELECT name FROM people WHERE person_id IN (2,5)");
  await hit('#execute');await p.waitForSelector('#result table');assert.match(await p.locator('#status').innerText(),/2 rows/);
  await p.context().close();
 }
})
