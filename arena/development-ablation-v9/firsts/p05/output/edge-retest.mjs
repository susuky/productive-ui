import {run,sql} from './browser.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
await run('site',async page=>{
 const p=await page(320,480);
 await p.load();await p.hit('[data-action="loadDemo"]');await p.waitForSelector('#result td');assert.match(await p.locator('#result').innerText(),/Diane/);await p.snap('retest-demo');
 await p.load('play/#fixtures/workshop.sqlite');
 await p.fill('#editor',"select booking_id, note, paid_twd, status, workshop_id, person_id, booked_on from bookings order by booking_id");
 await p.hit('#execute');await p.hit('#expand');await p.snap('retest-edge-start');
 await p.locator('#result tbody tr').nth(10).evaluate(el=>el.scrollIntoView({block:"start"}));
 await p.snap('retest-edge-111');
 await p.hit('#switch-view');await p.snap('retest-edge-111-grid');await p.hit('#switch-view');await p.snap('retest-edge-111-rows');
 await p.hit('#expand');await p.snap('retest-edge-111-back');
 await p.setViewportSize({width:390,height:640});await p.snap('retest-edge-111-resized');
 await p.setViewportSize({width:320,height:480});
 await p.fill('#editor','select 1234 as id, 42 as total');
 await p.hit('#execute');await p.snap('retest-fit-table');
 await p.hit('#workspace');await p.locator('#json-file').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await p.waitForSelector('#retry');await p.snap('retest-bad-workspace');
 await p.hit('#clear-message');assert.equal(await p.locator('#editor').evaluate(e=>e.value),'select 1234 as id, 42 as total');
 console.log('demo, rows, grid, resize, failed import on current work')
})
