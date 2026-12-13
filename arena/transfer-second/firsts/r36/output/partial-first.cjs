const assert=require('assert/strict');
require('./host.cjs')(async open=>{
 const p=await open(360,720,true);
 await p.tap('[data-id=E100]');
 const swimmer=x=>'.mainRow[data-id="E100-S'+x+'"]';
 const place=async()=>p.locator('.mainRow').evaluateAll(els=>els.map(el=>el.dataset.id.slice(-3)));
 const reseed=async()=>{await p.tap('#reseed');await p.tap('[data-do=confirmReseed]')};
 const scratch=async id=>{await p.tap(swimmer(id));await p.tap('[data-do=scratch]')};
 await scratch('004');await reseed();
 assert.deepEqual(await place(),['','','014','','','','003','005','002','001','013','006']);
 console.log('PASS 7 active / 1 scratched: one unseeded in the slow heat, six in the final heat');
 await scratch('006');await reseed();
 assert.deepEqual(await place(),['013','001','002','005','003','014']);
 assert.equal(await p.locator('.extra').count(),2);
 console.log('PASS 6 active / 2 scratched: one heat, both previous positions still accessible');
 await p.tap('#undo');await p.tap('#undo');await p.tap('#undo');await p.tap('#undo');
 assert.deepEqual(await place(),['','','006','014','','','013','001','004','002','005','003']);
 console.log('PASS four undo operations on phone restored initial partial and final heats');
});
