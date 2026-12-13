import {test} from './browser.mjs';
import assert from 'node:assert/strict';
await test(async client=>{
 const p=await client(320,568);
 await p.locator('#lane-1-6').tap({position:{x:5,y:30}});
 await p.fill('#time','00:36.15');
 await p.tap('#editForm .primary');await p.tap('#seed');await p.tap('#confirm');
 assert.match(await p.innerText('#lane-1-1'),/S012/);
 assert.match(await p.innerText('#lane-1-6'),/S010/);
 assert.match(await p.innerText('#lane-1-5'),/S007/);
 assert.match(await p.innerText('#lane-1-3'),/S003/);
 await p.tap('[data-event="E100"]');await p.tap('#lane-1-4');await p.tap('#scratch');
 await p.tap('#lane-1-3');await p.tap('#scratch');await p.tap('#seed');await p.tap('#confirm');
 assert.equal(await p.locator('.heat').count(),1);
 await p.tap('#scratch-E100-S006');await p.tap('#restore');await p.tap('[data-h="2"][data-l="3"]');
 assert.match(await p.innerText('#lane-2-3'),/S006/);
 console.log('Tie ordering, edge touch, heat reduction after reseed and restoring to a new heat passed');
});
